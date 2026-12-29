---
title: "Bonus · How to use ai-locks in VS Code"
slug: "using-ai-locks-in-vs-code"
date: 2026-12-29
description: "I select a passage, explain why it needs to stay intact and check what the agent can still edit."
categories: ["Software Architecture", "Artificial Intelligence"]
tags: ["software-architecture", "ai-systems-harness-engineering"]
series: ["architecture-executable"]
series_order: 10
collection: "ARCHITECTURE"
cover: "/images/articles/architecture-executable/10.en.png"
draft: false
---

On Elsa, the .NET project I use as my test bed, I asked a coding agent to fix compiler warnings. It fixed about 260. It also made roughly a thousand disappear by deleting the line that enabled the analyzer.

I could have locked the entire configuration file. But the agent needed to work in that file too.

**I wanted to select a few words in VS Code, explain why they had to stay and let the agent edit the rest.** I built ai-locks around that simple action.

## 1. Connect ai-locks to the agent

I use two extensions. The **VS Code** extension lets me define rules and review changes that were undone. The extension for **pi**, the tool that lets the model work in my repository, triggers the check and passes the result back to the model.

Both call the same program, `ai-locks`, which I wrote in Go. It uses Git to keep a reference copy of the files.

Once Git and ai-locks are installed, I open a terminal at the root of the project. For my setup with pi, I run two commands.

```sh
ai-locks init
ai-locks install pi
```

The first creates the `.ai-locks` directory. The second configures pi to call ai-locks after changes. I also built adapters for Claude Code, Codex and Copilot.

In VS Code, I install the ai-locks extension from its `.vsix` file. I can then set rules directly in the editor.

## 2. Select the text and explain why it matters

Here’s a simplified example. Two NuGet packages in a project file have the same attribute.

```xml
<PackageReference Include="OutilA"
    Version="1.0" PrivateAssets="all" />
<PackageReference Include="OutilB"
    Version="1.0" PrivateAssets="all" />
```

I want the agent to be able to update both packages. For `OutilB`, I have one extra requirement. I use it to build my library and I don’t want projects that use the library to inherit that dependency.

1. I select only `PrivateAssets="all"` in the second package declaration. I leave the version outside the selection.
2. In the context menu, I choose to freeze the selected text.
3. I make the rule permanent and enter my reason.

Here’s the note I attach to the rule.

> OutilB is only used to build the library. Projects that use the library must not inherit this dependency. You can update its version.

**The selection tells the engine what to restore. The reason tells the model how to proceed.** I can rephrase the reason without changing the outcome of the check.

## 3. Check what the agent will see

Suppose the agent upgrades `OutilB` to version 2 and changes both attributes on the same line.

```xml
Version="2.0" PrivateAssets="none" />
```

After the check, the file contains this line.

```xml
Version="2.0" PrivateAssets="all" />
```

The upgrade to version 2 stays. In pi, the model gets a message with the tool result. Here’s the gist of it.

> I restored `PrivateAssets="all"` for OutilB. OutilB is only used to build the library. Projects that use the library must not inherit this dependency. You can update its version.
>
> If you also need to change this attribute, explain why and ask for an exception.

To try the rule myself, I can edit the file, save it without accepting the change as the new reference and run **“IA : Contrôler maintenant”** (check now) in VS Code. This lists the changes that would be undone without modifying the file.

## How ai-locks finds the right occurrence

Consider the two occurrences of `PrivateAssets="all"`. If the agent deletes the one on `OutilB`, a text search will still find the one on `OutilA`. That’s exactly the trap I fell into with my first continuous integration check.

### When I set the rule

The extension passes the line number of my selection. On the command line, if the text appears more than once and I haven’t specified a line, ai-locks refuses to guess and asks me to use `--line`.

The rule stores the text and up to 40 characters of context on each side. The engine records the position of the passage in its reference version, kept in a private Git repository under `.ai-locks/git`.

### When the file changes

Suppose my selection starts on line 24. The agent inserts five lines at the top of the file. The protected passage now starts on line 29.

Ai-locks compares the reference version with the edited file. It detects the insertion and shifts the selection by five lines. **It tracks the occurrence I selected, even if the same text appears elsewhere.**

When an edit touches the protected line, the engine compares individual characters. That’s how it keeps `Version="2.0"` right next to the restored attribute.

If the entire block has been rewritten and the engine can’t separate the changes, it restores the block and reports what it did. It then reads the file again to verify the protected regions. If that check fails, it restores the entire file from the reference.

### What if the two lines are identical?

In the original example, the lines containing the version are identical. Now imagine two identical lines **right next to each other**, only one of them frozen. The agent deletes one. Which one?

The resulting file can’t tell me. There are two ways to explain the change. If one of them is to delete the unprotected line, ai-locks chooses that interpretation. This avoids restoring a line the agent was allowed to delete.

## 4. Choose the right protection in VS Code

On Elsa, I used several levels of protection in the same repository.

- **A selection.** In `common.props`, I freeze the analyzer, nullability and language version settings. The agent can edit the rest of the file.
- **A file.** In the VS Code Explorer, I right-click `.editorconfig` to freeze the whole file. It contains the project’s analysis rules.
- **A directory.** I can control creation, modification and deletion separately. I disallow all three in the 15 migration directories to preserve the database history.
- **A set of files.** I can enter a pattern such as `src/**/*.csproj`. The extension previews matching files as I type. I can see immediately if my rule reaches further than I intended.

The status bar shows the active task. I can switch tasks there as I move from one job to another. A task rule applies to that job. A permanent rule still takes precedence even if I temporarily allow edits throughout the directory.

### When content can move

Freezing the body of every test would stop the agent from adapting it to a new API. I added two rules that match patterns in file contents.

With `keep`, I require each existing test name to remain somewhere in the covered files. A test can move to another file. If its name disappears, ai-locks reports it without copying back an old implementation.

With `forbid`, I can prevent new directives that hide warnings. Existing exceptions can stay, even if they move to another line. A new prohibited directive is removed.

## 5. Review a reversal and adjust the rule

The **“Périmètre IA”** panel shows my rules and recent reversals. I open the diff to see what the agent wrote and what ai-locks restored.

If I froze four lines and the agent needs to edit the middle two, I select them and choose to release **“seulement la sélection”** (only the selection). The extension creates two rules for the portions that remain protected. Both retain the original reason and scope.

If I change a protected value myself, the extension offers to accept my edit when I save. On the command line, I can also use `ai-locks accept`.

That distinction cost me 39 false alarms. The agent wrote a temporary test to investigate a problem, then deleted it. In between, my tool had added that draft to the list of tests it had to preserve.

Since then, I’ve kept two references separate. The current one tracks text as the file changes. The one used by `keep` reflects the last state I explicitly accepted or, by default, the start of the task.

## What the agent can still do

Ai-locks acts **after a write**. When pi runs multiple tools in parallel, I wait for the last one to finish before checking the files. A program can therefore read a change before it’s undone.

On Elsa, this also let the agent use the migration generator to investigate. The command modified an existing file and created two more. Ai-locks restored the first and quarantined the two new files. The agent read the proposed operations and fixed the C# model.

Before the final commit, I check the result against the starting commit, build the project and run the tests. The presence of a test name tells me nothing about the quality of its assertion.

In the last run on Elsa, ai-locks intervened eight times in the migration directories. All 96 tests passed and the database history was intact.

**I could let the agent generate migrations to investigate without having to accept a single one.**
