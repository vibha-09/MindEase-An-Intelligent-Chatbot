<div align="center">

# MindEase
### An Intelligent Chatbot for Mental Healthcare Support

**Emotion-aware conversational AI · Parameter-efficient LLM fine-tuning · Digital wellness**

![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![Mistral](https://img.shields.io/badge/Model-Mistral--7B-F59E0B)
![QLoRA](https://img.shields.io/badge/Fine--tuning-QLoRA-7C3AED)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Status](https://img.shields.io/badge/Status-Research%20Prototype-64748B)

[Overview](#overview) · [Architecture](#system-architecture) · [Methodology](#model-training) · [Results](#experimental-results) · [Setup](#getting-started)

<img src="assets/dashboard.png" alt="MindEase dashboard" width="950" />

</div>

## Overview

MindEase is an AI-powered mental wellness research prototype that combines a counseling-domain language model with emotion-aware conversations, rule-based crisis detection and interactive self-care tools. Developed at Ramaiah Institute of Technology in 2025, the project explores how parameter-efficient adaptation of open-weight language models can support context-sensitive conversations within an integrated application.

The research centers on adapting **Mistral-7B using QLoRA** on the CounselChat dataset, reducing the need to update the full model during supervised fine-tuning. The application brings together conversational support, journaling, mood visualization, cognitive behavioral therapy (CBT) prompts and meditation exercises.

> **Research prototype:** MindEase is not a medical device, diagnostic tool, therapist or emergency service. Generated responses may be incorrect or inappropriate. Crisis keyword detection can miss emergencies or produce false alerts; do not rely on it for urgent assistance.

## Key features

| Module | Functionality |
| --- | --- |
| Conversational AI | Counseling-domain response generation using the documented fine-tuned Mistral-7B model |
| Emotion awareness | Text-based sentiment and emotional context for supportive responses |
| Crisis protection | Rule-based distress detection, resource prompts and optional emergency-contact notifications |
| Mood tracker | Mood logging and visualization of emotional trends |
| Journal | Free-form reflections and guided writing prompts |
| CBT workshop | Structured thought-reframing exercises |
| Meditation | Guided mindfulness and timed breathing exercises |

## System architecture

The following diagram summarizes the architecture described in the project manuscript. It is a conceptual design, not a verified runtime trace of the current repository.

```mermaid
flowchart TD
    U[User] --> UI[React / Vite interface]
    UI --> A[Text and emotion analysis]
    A --> C{Crisis keyword detected?}
    C -->|Yes| E[Support resources and opt-in alerts]
    C -->|No| M[Mistral-7B + QLoRA adapters]
    M --> R[Context-sensitive response]
    R --> UI
    E --> UI
    UI --> W[Mood tracker / Journal / CBT / Meditation]
    W --> D[Local data storage design]
```

The report describes a local inference architecture with FastAPI communication. The checked-in environment template also exposes OpenRouter, Twilio and EmailJS configuration. Consequently, offline operation and use of the fine-tuned checkpoint by the current UI should not be assumed without testing the selected inference and notification paths.

## Model training

### Dataset preparation

The project uses [CounselChat](https://huggingface.co/datasets/nbertagnolli/counsel-chat), a corpus of counseling questions and counselor responses covering topics such as stress, anxiety, grief and relationships.

1. Remove incomplete or irrelevant entries.
2. Format questions and responses into instruction-aligned training examples.
3. Tokenize using the Mistral tokenizer and prepare batches.
4. Perform supervised fine-tuning with quantized low-rank adapters.
5. Evaluate response generation against reference counselor responses.

### Parameter-efficient fine-tuning

| Component | Method |
| --- | --- |
| Base model | Mistral-7B |
| Adaptation | Quantized Low-Rank Adaptation (QLoRA) |
| Quantization | 4-bit, using bitsandbytes |
| Trainable parameters | Low-rank adapters via PEFT; frozen base weights |
| Training | Supervised fine-tuning using TRL SFTTrainer |
| Tokenization and model loading | Hugging Face Transformers |

QLoRA reduces training memory requirements by combining quantized base weights with trainable low-rank adapters. Exact hyperparameters and measured memory savings are not established in the supplied reports.

## Experimental results

The project report (Chapter 9) and manuscript (Section IV) report the following results for the fine-tuned model on the CounselChat test split.

| Metric | Reported score |
| --- | ---: |
| BLEU | 0.9819 |
| ROUGE-1 | 0.9869 |
| ROUGE-2 | 0.9861 |
| ROUGE-L | 0.9865 |
| ROUGE-Lsum | 0.9869 |
| BERTScore F1 | 0.89 (author-reported) |
| Perplexity | 6.35 |

<p align="center">
<img src="assets/training-loss.png" width="48%" alt="Training loss curve" />
<img src="assets/bleu-rouge.png" width="48%" alt="BLEU and ROUGE scores" />
</p>

The training curve shows an overall reduction in training loss. BLEU and ROUGE measure lexical overlap with reference responses, while perplexity measures predictive fit under the evaluation protocol. [BERTScore](https://github.com/Tiiiger/bert_score) measures contextual similarity between generated and reference responses. The BERTScore F1 value is author-reported; its evaluation configuration and underlying outputs were not supplied.

**Evaluation caveats:** The unusually high overlap scores warrant independent reproduction, checks for train/test duplication and verification that reference answers were not included in generation inputs. Training loss alone cannot rule out overfitting. These metrics do not establish empathy, clinical effectiveness or crisis-detection accuracy. No controlled baseline comparison or clinical validation is established here.

## Application screenshots

Screenshots are extracted from the original project report (Figures 9.6–9.12). Contact details in the crisis settings screenshot have been masked for privacy.

| AI chat | Crisis protection settings |
| --- | --- |
| ![Chat](assets/chat.png) | ![Crisis settings](assets/crisis.png) |
| **Journal** | **Mood tracker** |
| ![Journal](assets/journal.png) | ![Mood tracker](assets/mood.png) |
| **CBT workshop** | **Meditation center** |
| ![CBT workshop](assets/cbt.png) | ![Meditation](assets/meditation.png) |

## Technology stack

| Layer | Technologies |
| --- | --- |
| Model training (documented) | Python, PyTorch, Transformers, PEFT, TRL, bitsandbytes |
| Frontend (repository) | React, TypeScript, Vite, Tailwind CSS |
| Visualization | Recharts |
| Backend (documented design) | FastAPI |
| Optional external integrations (environment template) | OpenRouter, Twilio, EmailJS |

## Repository structure

```text
MindEase-An-Intelligent-Chatbot/
├── qlora-mistral-counsel/   # Model-related artifacts directory
├── src/                    # Application source
├── .env.example            # Configuration template
├── package.json            # Dependencies and scripts
├── package-lock.json
├── vite.config.ts
├── tailwind.config.js
├── assets/                 # README figures and screenshots
└── README.md
```

## Getting started

### Run the frontend

Install Node.js and npm, then run:

```bash
git clone https://github.com/vibha-09/MindEase-An-Intelligent-Chatbot.git
cd MindEase-An-Intelligent-Chatbot
npm ci
npm run dev
```

Open the local URL printed by Vite. For a production build or lint check:

```bash
npm run build
npm run lint
```

### Model and service configuration

The repository includes `.env.example` and `qlora-mistral-counsel/`. Review these alongside the application source before configuring inference or notifications. The exact local model-server startup procedure and checkpoint compatibility have not been verified, so the frontend commands alone do not guarantee local fine-tuned inference.

**Security:** Vite exposes `VITE_*` variables to client-side code. Never put private API keys, Twilio authentication tokens or private encryption keys in a frontend bundle. Move sensitive operations to a trusted backend, keep secrets out of version control and use synthetic data for testing. External integrations may transmit data outside the device; review consent and data handling before enabling them.

## Limitations and future work

- Reproduce the language-generation evaluation with leakage-resistant splits and a base-model comparison.
- Evaluate emotional alignment and safety with structured human review.
- Improve crisis detection beyond keyword matching and measure false positives and false negatives.
- Validate local inference, data protection and opt-in notification behavior end to end.
- Explore multilingual and multimodal emotion recognition as future extensions.
