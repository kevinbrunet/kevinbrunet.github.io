---
title: "Basalt vs llama.cpp: the differences for running AI locally"
seo_title: "Basalt vs llama.cpp: differences, performance and which to choose"
slug: "basalt-vs-llama-cpp"
date: 2026-12-04
description: "llama.cpp prioritizes compatibility. Basalt focuses on NVIDIA Blackwell GPUs. Here is what sets them apart and when each is worth considering."
categories: ["Artificial intelligence", "Software architecture"]
tags: ["ai-platform-engineering"]
collection: "ARCHITECTURE"
cover: "/images/articles/basalt-vs-llama-cpp.en.png"
draft: false
---

## Speed: Basalt against llama.cpp

The Basalt project publishes a direct comparison using **Inkling 2 Mini on a single RTX 5090 at 400 W**. Both engines receive the same input tokens, with matching generation lengths and temperatures.

| Response type | llama.cpp | Basalt | Throughput ratio |
| --- | ---: | ---: | ---: |
| Conversation | 94.5 tokens/s | 347 tokens/s | × 3.7 |
| Structured output | 92.5 tokens/s | 628 tokens/s | × 6.8 |
| Prose | 94.5 tokens/s | 296 tokens/s | × 3.1 |

**In these tests, Basalt generates roughly 3 to 7 times faster.** The largest gain is on structured output, where its drafting mechanism makes more successful predictions.

The configurations differ: Basalt uses its NVFP4/MXFP8 pack with speculative decoding, while llama.cpp uses an IQ4_NL GGUF without that acceleration. The table compares these two complete configurations, without isolating the engine’s contribution or establishing equal quality.

Source: [Basalt’s published comparison for Inkling 2 Mini](https://github.com/jesdga95/basalt/blob/main/docs/models/inkling2.md#speed), with llama.cpp at commit `29b52d398`, the model fully loaded onto the GPU and Flash Attention enabled. Ratios calculated from the published throughput figures. These results come from the Basalt team.

For running an LLM locally, llama.cpp offers considerable freedom in hardware and model choices. Basalt explores another approach: focusing on NVIDIA Blackwell GPUs to extract more performance from them.

Both projects provide an inference engine and a server that your applications can use: [llama.cpp](https://github.com/ggml-org/llama.cpp) on one side, [Basalt](https://github.com/jesdga95/basalt) on the other.

Their main difference lies in their ambitions. **llama.cpp aims to run on many different machines. Basalt concentrates on NVIDIA Blackwell GPUs to make the most of their capabilities.**

## The comparison at a glance

| | llama.cpp | Basalt |
| --- | --- | --- |
| **Approach** | A versatile engine for many kinds of hardware | An engine specialized for NVIDIA Blackwell |
| **Hardware** | CPU only, Macs with Apple GPUs, NVIDIA, AMD or Intel GPUs depending on the configuration | Blackwell GPUs such as the RTX 5090, or compatible machines such as DGX Spark |
| **Operating systems** | Linux, Windows and macOS | Linux and Windows on supported platforms |
| **Models** | A wide selection of supported architectures using GGUF files | A selection of models prepared as `.basalt` files |
| **Memory** | Can distribute work between the CPU and GPU | Can use system RAM for some large models, with rules specific to each |
| **Application integration** | Server with OpenAI- and Anthropic-compatible APIs | Server with OpenAI- and Anthropic-compatible APIs |
| **Main benefit** | Flexibility in hardware and model choices | Exploring the performance of a targeted Blackwell configuration |

These differences are described in Basalt’s [platform documentation](https://github.com/jesdga95/basalt/blob/main/docs/platforms.md) and [model format](https://github.com/jesdga95/basalt/blob/main/docs/model-file.md), alongside llama.cpp’s [build guide](https://github.com/ggml-org/llama.cpp/blob/master/docs/build.md) and [server documentation](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md).

## llama.cpp: the freedom to switch machines

llama.cpp’s appeal becomes clear when you have several computers. You can use it on a Mac, on a PC with a graphics card, or on a machine that only has its CPU.

Speed will depend on the hardware, but you stay within the same software environment. You can also choose among the models whose architectures llama.cpp supports.

It is a practical starting point for exploring local AI, trying several models or equipping different workstations. You have more room to adapt the model to the machine available.

## Basalt: focusing on a machine to go faster

Basalt narrows the scope to one GPU family and a selection of models. That choice enables optimizations tailored to the combination.

It prepares `.basalt` files that can bundle the model and acceleration components. Depending on the model, a mechanism drafts several tokens ahead, then the main model checks them. When the proposals are correct, generation can move faster. This technique is called **speculative decoding**.

llama.cpp also offers speculative decoding. The difference therefore lies in how the engine, model and its components are prepared and optimized together.

The tradeoff is that you need to check whether Basalt supports your GPU and model. **Owning an NVIDIA GPU is not enough: Basalt targets Blackwell.**

## Which should you choose?

**Do you have a Mac, an AMD GPU, an older NVIDIA GPU, or want to use the CPU alone?** llama.cpp addresses that need for compatibility.

**Do you want to try many models and switch hardware easily?** llama.cpp has the broader scope of the two.

**Do you have a Blackwell workstation and a model that Basalt supports?** Basalt is worth trying alongside llama.cpp. This is where its specialization has a direct appeal.

A few questions are enough for that trial: does the response start sooner? Does it appear faster? Is it still as good? Does the model fit comfortably in memory?

{{< thesis >}}
llama.cpp prioritizes versatility. Basalt prioritizes optimizing a more specific hardware and model combination. The former broadens your options, while the latter deserves attention if your configuration matches its target.
{{< /thesis >}}

## Sources

- [Basalt: project overview](https://github.com/jesdga95/basalt).
- [Basalt: supported hardware and operating systems](https://github.com/jesdga95/basalt/blob/main/docs/platforms.md).
- [Basalt: model files and bundled components](https://github.com/jesdga95/basalt/blob/main/docs/model-file.md).
- [Basalt: Inkling 2 Mini comparison with llama.cpp on RTX 5090](https://github.com/jesdga95/basalt/blob/main/docs/models/inkling2.md#speed).
- [llama.cpp: project overview](https://github.com/ggml-org/llama.cpp).
- [llama.cpp: hardware and build instructions](https://github.com/ggml-org/llama.cpp/blob/master/docs/build.md).
- [llama.cpp: server and features](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md).
