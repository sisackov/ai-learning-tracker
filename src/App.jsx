import { useState, useEffect } from "react";

// ─── ROADMAP DATA (from your Drive roadmap) ───────────────────────────────────
const PHASES = [
  {
    id: 1,
    title: "Foundations",
    subtitle: "How AI Actually Works",
    weeks: "Weeks 1–3",
    color: "#38bdf8",
    colorDim: "rgba(56,189,248,0.12)",
  },
  {
    id: 2,
    title: "Hands-on Python & PyTorch",
    subtitle: "Write Actual Code",
    weeks: "Weeks 4–7",
    color: "#818cf8",
    colorDim: "rgba(129,140,248,0.12)",
  },
  {
    id: 3,
    title: "Transformers & Hugging Face",
    subtitle: "Modern AI",
    weeks: "Weeks 8–12",
    color: "#34d399",
    colorDim: "rgba(52,211,153,0.12)",
  },
  {
    id: 4,
    title: "Chess Trainer — Capstone",
    subtitle: "Build the Final App",
    weeks: "Weeks 13–16",
    color: "#fb923c",
    colorDim: "rgba(251,146,60,0.12)",
  },
  {
    id: 5,
    title: "AI Agents in Production",
    subtitle: "Tools, MCP, Memory & Deployment",
    weeks: "Weeks 17–18",
    color: "#ec4899",
    colorDim: "rgba(236,72,153,0.12)",
  },
];

// ─── GLOSSARY ─────────────────────────────────────────────────────────────────
// Long-form definitions — beginner-friendly, with analogies and examples
const GLOSSARY = [
  {
    id: "g_neuron", phase: 1, term: "Neuron (Artificial)",
    short: "The most basic building block of a neural network — a tiny mathematical function that takes numbers in, does a simple calculation, and produces a number out.",
    long: "Think of a neuron like a tiny decision-maker. Imagine you're deciding whether to go for a walk. You might consider three things: Is it sunny? Is it warm? Are you free? Each of these influences your decision differently — maybe you care a lot about being free, somewhat about warmth, and only a little about sun. You weigh each input by how much it matters, add them all up, and if the total crosses some threshold, you decide \"yes, I'll walk.\" That's exactly what an artificial neuron does.\n\nMathematically: a neuron takes inputs (numbers), multiplies each by a \"weight\" (how much that input matters), adds them all up, adds a \"bias\" (a baseline tendency), and runs the result through an \"activation function\" (which decides how strongly to fire). The final number is the neuron's output, which gets passed to other neurons.\n\nA single neuron is almost useless. The magic happens when you connect thousands or millions of them in layers — each layer's outputs become the next layer's inputs. By the time the signal reaches the final layer, the network has done something genuinely complex, like recognizing a cat in a photo or generating the next word in a sentence. The \"learning\" happens by adjusting the weights and biases of every neuron in the network until it gives correct answers.",
    related: ["Weights", "Bias", "Activation Function"],
  },
  {
    id: "g_weights", phase: 1, term: "Weights",
    short: "The numbers inside a neural network that determine how strongly each input influences each neuron. Training adjusts these.",
    long: "Weights are the part of the network that actually gets learned during training. When people say a model has \"billions of parameters,\" they mostly mean it has billions of weights.\n\nGoing back to the walk-decision example: the weight on \"is it sunny?\" might be 0.3, the weight on \"are you free?\" might be 0.9, and the weight on \"is it warm?\" might be 0.5. These numbers say \"freedom matters most, then warmth, then sun.\" If a neighbor uses different weights — say 0.9 for sun, 0.1 for freedom — they'll make different walking decisions even with the same inputs. The weights ARE the personality of the model.\n\nA high positive weight means \"this input strongly pushes my output up.\" A high negative weight means \"this input strongly pushes my output down.\" A weight near zero means \"I don't really care about this input.\" Initially, weights are set to small random numbers (because at the start, the model doesn't know anything). Training is the process of nudging each weight up or down, millions of times, until the network's outputs match the correct answers in your training data.\n\nA modern large language model like Claude has hundreds of billions of weights. Storing all of them is what makes these models so big — a 70 billion parameter model takes about 140 GB just to hold its weights in memory.",
    related: ["Neuron", "Bias", "Backpropagation"],
  },
  {
    id: "g_bias", phase: 1, term: "Bias",
    short: "A constant added to a neuron's output, separate from the weighted inputs. It's the neuron's default tendency.",
    long: "Bias lets a neuron \"fire\" even when all its inputs are zero, or stay silent even when inputs are present. Think of it as the neuron's default mood, or its baseline tendency.\n\nHere's an example. Imagine a neuron that decides \"should I send a notification to the user?\" The inputs might be: did they open the app today, did they have unread messages, is it morning. If all those are zero, you'd think the neuron's output should be zero too — no reason to notify. But maybe you want the neuron to have a slight bias toward sending notifications anyway (a positive bias), or a slight bias against (a negative bias) so it only fires when inputs are very strong. The bias gives the neuron that built-in default.\n\nMathematically, bias just shifts the activation curve. Without bias, every neuron's decision boundary would have to pass through the origin — which is very limiting. With bias, the network can represent far richer patterns.\n\nYou can think of weights as \"how should I respond to evidence?\" and bias as \"what should I think when there is no evidence?\" Both are learned from data during training, side by side.",
    related: ["Neuron", "Weights"],
  },
  {
    id: "g_activation", phase: 1, term: "Activation Function",
    short: "A small nonlinear math function applied to a neuron's output. It's what gives neural networks their ability to learn complex patterns.",
    long: "Why is this needed? Imagine you stack 100 layers of neurons, but every neuron just does (input × weight) + bias — pure addition and multiplication. It turns out that no matter how many such layers you stack, the whole thing collapses mathematically into a single layer. You can't learn anything more complex than a straight line. That's useless for real problems, where the pattern between inputs and outputs is rarely a straight line.\n\nActivation functions break that linearity. The most common one today is ReLU (Rectified Linear Unit), which is delightfully simple: if the input is negative, output zero; if positive, output the input unchanged. So ReLU(-3) = 0, and ReLU(5) = 5. That tiny \"kink\" at zero is enough to let stacked layers learn arbitrarily complex curves.\n\nOther activation functions you'll encounter: Sigmoid (squashes everything to between 0 and 1, useful for probabilities), Tanh (similar but between -1 and 1), and GELU/SiLU (smoother variants of ReLU used in modern Transformers). Each has tradeoffs in speed, gradient behavior, and what kinds of patterns they make easy to learn.",
    related: ["Neuron", "Vanishing Gradient"],
  },
  {
    id: "g_loss", phase: 1, term: "Loss Function",
    short: "A number that measures how wrong the model is. Training is the process of making this number as small as possible.",
    long: "Imagine you're teaching a child to estimate the height of buildings just by looking at them. They guess \"200 feet\" and the real answer is \"300 feet.\" The \"loss\" is how far off they are — in this case, 100 feet. If you square the difference (100² = 10,000), bigger mistakes get punished more than small ones. That squared-error idea is called Mean Squared Error and it's one of the most common loss functions for predicting numbers.\n\nFor classification (where the model is choosing among categories like \"cat / dog / bird\"), the typical loss is \"cross-entropy.\" Without getting into the math, cross-entropy is high when the model is confidently wrong (\"99% sure it's a cat\" when it's actually a dog) and low when the model is correctly confident. It punishes confident mistakes much harder than hesitant ones, which is exactly what you want.\n\nThe loss function is the compass. The model adjusts its weights to make the loss go down. Every step in training is \"compute the loss, figure out how each weight contributed to it, nudge weights to reduce it, repeat.\" Choose the wrong loss function and the model will optimize for the wrong thing — this is one of the most common quiet bugs in machine learning.",
    related: ["Gradient Descent", "Backpropagation"],
  },
  {
    id: "g_gradient_descent", phase: 1, term: "Gradient Descent",
    short: "The algorithm that trains neural networks. It finds good weight values by repeatedly making tiny adjustments that reduce the loss.",
    long: "The classic analogy: imagine you're standing on a hilly landscape, blindfolded, trying to reach the lowest valley. You can't see, but you can feel which way the ground slopes under your feet. So you take a small step in the steepest downhill direction. Then you feel the slope again and take another step. And another. Eventually you'll end up in a valley.\n\nThat's exactly what gradient descent does. The \"landscape\" is the loss function — it has high points (bad weights) and valleys (good weights). The \"slope\" at each point is called the gradient (basically, how much each weight affects the loss). Gradient descent computes that slope and takes a small step in the direction that reduces the loss most. Then it does it again. Millions of times.\n\nThe size of each step is controlled by the \"learning rate.\" Modern deep learning training is essentially \"gradient descent with sophisticated tweaks\" — variants like SGD, Adam, and AdamW are all flavors of this same core idea, with different tricks for choosing better step directions and step sizes.\n\nOne thing to know: real loss landscapes are extremely high-dimensional (one dimension per weight, so potentially billions of dimensions). Our visual intuition of \"hills and valleys\" mostly survives, but with lots of strange side effects we don't have to worry about as beginners.",
    related: ["Loss Function", "Backpropagation", "Learning Rate"],
  },
  {
    id: "g_backprop", phase: 1, term: "Backpropagation",
    short: "The algorithm that figures out how each weight contributed to the model's error, so we know which way to nudge each one.",
    long: "Suppose your network looks at a photo and predicts \"dog\" but the real answer is \"cat.\" The output is wrong — but whose fault is it? Was it the last layer's weights? The layer before that? The very first layer? Each weight had some role in the final prediction, and we need to know how much each one contributed to the mistake.\n\nBackprop solves this by working backwards. It starts at the loss (the final error), then walks layer by layer toward the input, using calculus (the chain rule) to compute \"if I change THIS weight by a tiny amount, how much would the loss change?\" That number, computed for every weight, is the gradient. Then gradient descent uses those gradients to update all the weights simultaneously.\n\nThe genius of backprop is that it does this efficiently. A naive approach would require computing the loss separately while tweaking each weight one at a time — impossibly slow for billions of parameters. Backprop computes all the gradients in essentially one backwards pass through the network.\n\nYou almost never write backprop yourself today — frameworks like PyTorch handle it automatically (see Autograd). But understanding it conceptually is essential, because debugging training problems often comes down to understanding what backprop is doing.",
    related: ["Gradient Descent", "Loss Function"],
  },
  {
    id: "g_forward_backward", phase: 1, term: "Forward Pass / Backward Pass",
    short: "The two halves of one training step: forward = make a prediction; backward = figure out what went wrong.",
    long: "The forward pass is the model making a prediction. You give it an input (say, a photo). The numbers flow forward through the network: input layer → hidden layers → output layer. Each layer transforms the numbers using its weights and activation functions. At the end, the output layer produces a prediction (say, \"78% cat, 22% dog\"). Then you compare the prediction to the correct answer and compute the loss.\n\nThe backward pass is the model figuring out what went wrong. Starting from the loss, gradients flow backward through the same network, layer by layer, using backpropagation. Each weight learns \"how much did I contribute to this error?\" By the end of the backward pass, every weight has a gradient attached to it — its share of the blame.\n\nThen the optimizer takes one step (using the gradients to nudge every weight slightly) and the cycle repeats with the next batch. Forward pass, backward pass, weight update. Forward pass, backward pass, weight update. Thousands of times per minute. That's training.\n\nWhy these terms matter: when you read PyTorch code, you'll see this exact structure constantly:\n  outputs = model(inputs)        # forward pass\n  loss = criterion(outputs, labels)\n  loss.backward()                # backward pass\n  optimizer.step()               # weight update\n\nRecognizing the pattern makes any training script readable.",
    related: ["Backpropagation", "Optimizer"],
  },
  {
    id: "g_lr", phase: 1, term: "Learning Rate",
    short: "The step size for gradient descent. Controls how big a jump the model takes each time it updates its weights.",
    long: "Going back to the blindfolded-on-a-hill analogy: the learning rate is how big your steps are. Too tiny (learning rate of 0.000001) and you'll take forever to reach the valley — training will inch along painfully and may never converge. Too big (learning rate of 5.0) and you'll leap over valleys and crash into hillsides on the other side, oscillating chaotically and never settling down.\n\nTypical learning rates for deep learning are between 0.001 and 0.0001. Finding the right one is part art, part experiment. A common workflow: start with something reasonable like 0.001, watch the loss curve. If it explodes or oscillates wildly, the rate is too high. If it barely moves, too low.\n\nModern training usually uses a \"learning rate schedule\" — start at one rate and decay it over time (large steps to make fast initial progress, then smaller steps to settle into a good minimum). Optimizers like Adam adapt the learning rate per-parameter automatically, which is why Adam often \"just works\" with default settings.\n\nThe learning rate is hands down the most important hyperparameter in deep learning. Get it badly wrong and nothing else matters.",
    related: ["Gradient Descent", "Optimizer", "Hyperparameter"],
  },
  {
    id: "g_hyperparam", phase: 1, term: "Hyperparameter",
    short: "A setting you choose before training begins. Hyperparameters control HOW the model learns; weights are WHAT it learns.",
    long: "Common hyperparameters include: learning rate, batch size, number of training epochs, number of layers in your network, number of neurons per layer, dropout rate, choice of optimizer, weight decay strength. None of these are learned — you pick them, the model trains, and then you see how well your choices worked.\n\nThe cooking analogy: parameters are the ingredients in your dish (what goes in). Hyperparameters are the cooking settings — temperature, time, which pan you use. The recipe doesn't tell you which oven temperature is \"correct\"; you experiment. Same dish, wrong oven temperature, different result.\n\nPicking good hyperparameters is one of the trickier parts of practical ML. There's no formula — just intuition, defaults that usually work, and experiments. Tools like Weights & Biases, Optuna, or Ray Tune help you run \"hyperparameter sweeps\" — train the model many times with different hyperparameter combinations and pick the best.\n\nImportant practical note: when people say \"the model has 7 billion parameters,\" they mean 7 billion learned weights, NOT hyperparameters. Hyperparameters are usually a few dozen settings total. The naming is historical and unfortunate — both words sound similar but they're fundamentally different things.",
    related: ["Learning Rate", "Weights"],
  },
  {
    id: "g_data_splits", phase: 1, term: "Training / Validation / Test Set",
    short: "Three slices of your data: train teaches the model, validation checks progress, test gives the final honest grade.",
    long: "Imagine you have 10,000 labeled examples. A typical split is 80/10/10:\n• Training set (8,000 examples) — what the model learns from. Every weight update is based on training data.\n• Validation set (1,000 examples) — what you use to check progress during training. After each epoch, evaluate the model on the validation set. This tells you when the model is overfitting (training loss goes down but validation loss goes up).\n• Test set (1,000 examples) — what you use ONCE at the very end, after all decisions are made, to get an honest estimate of how well your model will work on real data.\n\nWhy three sets and not two? Because if you tune your hyperparameters based on the validation set (try different learning rates, see which works best on validation), you've technically \"leaked\" information about validation into your model. So you need a third, completely untouched set to get a truly honest final number.\n\nThe school analogy: training set is your homework problems, validation set is the practice midterm (lets you check progress and adjust your study strategy), test set is the final exam (must be unseen for the grade to mean anything).\n\nCommon rookie mistake: looking at the test set during development and adjusting your model based on what you see. You've now contaminated it — your final test number isn't trustworthy. The discipline of \"don't touch the test set until you're done\" is harder than it sounds.",
    related: ["Overfitting", "Hyperparameter"],
  },
  {
    id: "g_overfit", phase: 1, term: "Overfitting",
    short: "When a model memorizes the training data instead of learning patterns. Performs great on what it has seen, fails on new data.",
    long: "The classic analogy: a student who memorizes the answers to a practice exam without understanding the material. They score 100% on the practice, but on the real test (with different questions about the same concepts) they fail miserably. They learned the test, not the subject.\n\nIn machine learning terms: imagine you're training a model to identify spam emails. You train it on 10,000 emails. An overfit model might learn \"any email containing the exact phrase 'click here now' on line 3 is spam.\" That rule perfectly classifies the training set but is useless on new emails because real spam doesn't follow that exact pattern.\n\nHow to spot it: watch two metrics during training. The training loss (on data the model is learning from) and the validation loss (on data it has never seen). In a healthy model, both go down. In an overfit model, training loss keeps dropping while validation loss starts rising — the model is getting \"better\" on training data but worse on new data.\n\nCommon cures: get more training data (the most effective fix); use regularization techniques like dropout or weight decay; make the model smaller; use early stopping (halt training when validation loss starts rising). Overfitting is one of the central practical problems of ML, and fighting it well is most of what separates good practitioners from bad.",
    related: ["Regularization", "Dropout", "Training / Validation / Test Set"],
  },
  {
    id: "g_regularization", phase: 1, term: "Regularization",
    short: "Any technique that prevents a model from overfitting. A broad umbrella covering many specific tools.",
    long: "The intuition: an overfit model is \"too flexible\" — it has enough capacity to memorize quirks of the training data that don't reflect real patterns. Regularization adds constraints that gently push the model toward simpler solutions. Simpler models tend to generalize better.\n\nThe major regularization techniques you'll encounter:\n• L2 regularization (weight decay): adds a penalty proportional to the squared sum of all weights. The model is now optimizing not just for low loss but also for small weights.\n• L1 regularization: similar but penalizes the absolute value of weights. Tends to push some weights to exactly zero, effectively removing connections.\n• Dropout: randomly turn off neurons during training (covered in its own entry).\n• Early stopping: stop training when validation loss stops improving, even if training loss is still going down.\n• Data augmentation: artificially expand your training set by transforming existing examples (rotating images, paraphrasing text). More data effectively fights overfitting.\n\nThe dieting analogy: regularization is like portion control. Without it, the model \"eats\" all the training data and gets bloated (overfit). With it, the model has to be more disciplined and learn what's actually important.\n\nIn practice, a tiny amount of weight decay (like 0.01 or 0.0001) plus dropout is the default starting point for most modern deep learning setups.",
    related: ["Overfitting", "Dropout"],
  },
  {
    id: "g_epoch", phase: 1, term: "Epoch / Batch",
    short: "An epoch = one full pass through the training dataset. A batch = a small chunk processed at once.",
    long: "A \"batch\" is a small chunk of training examples processed together in one step. Instead of feeding 1 example at a time (too slow) or all 100,000 examples at once (too much memory), training processes them in batches of, say, 32 or 64 or 256 examples. The model computes its predictions on the batch, calculates the average loss, and updates the weights based on the batch's gradients.\n\nAn \"epoch\" is one complete pass through the entire training dataset. If you have 100,000 training examples and a batch size of 100, then one epoch is 1,000 batches (100 × 1,000 = 100,000). After one epoch, the model has seen every example exactly once.\n\nTraining typically runs for many epochs — sometimes 5, sometimes 100, depending on the problem. The model gets better with each epoch (until it starts overfitting). Choosing batch size involves tradeoffs: bigger batches give smoother gradient estimates but use more memory and sometimes generalize less well; smaller batches are noisier but often produce models that generalize better.\n\nA useful intuition: think of an epoch as \"one full study session through the textbook\" and a batch as \"one page studied at a time.\" The model needs multiple study sessions, processing the material in digestible chunks.",
    related: ["Gradient Descent"],
  },
  {
    id: "g_tensor", phase: 2, term: "Tensor",
    short: "A multi-dimensional array of numbers. The basic data structure of every deep learning framework.",
    long: "Here's the dimensional ladder. A scalar is a single number, like 7. A vector is a list of numbers, like [1, 2, 3] — that's a 1-dimensional tensor. A matrix is a grid of numbers (rows and columns) — that's 2D. A 3D tensor is a stack of matrices. And so on.\n\nConcrete examples:\n• A grayscale image of size 28×28 is a 2D tensor (28 rows, 28 columns).\n• A color image of size 224×224 with 3 color channels is a 3D tensor (3 channels × 224 × 224).\n• A batch of 64 such color images is a 4D tensor (64 × 3 × 224 × 224).\n• A sequence of 1,000 word embeddings, each 768-dimensional, in a batch of 32 sequences, is a 3D tensor (32 × 1,000 × 768).\n\nTensors look a lot like NumPy arrays (and PyTorch tensors share most of NumPy's API on purpose), with two superpowers: they can run on GPUs (massive speedup for parallel math), and they automatically track operations done to them so gradients can be computed (see Autograd).\n\nMost of practical deep learning code is \"moving tensors around, applying operations, checking shapes.\" A surprising amount of debugging is just \"why does my tensor have the wrong shape?\" ",
    related: ["Autograd", "GPU / CUDA"],
  },
  {
    id: "g_gpu", phase: 2, term: "GPU / CUDA",
    short: "A GPU is a chip designed for parallel math, perfect for neural network training. CUDA is NVIDIA's framework for using GPUs.",
    long: "Why are GPUs good at AI? Because both graphics and neural networks involve the same fundamental operation: lots of small math problems that can all be solved in parallel. A typical GPU has thousands of small processing cores that all work simultaneously. A typical CPU has 8-32 cores that work sequentially but on more complex tasks. For matrix multiplications (the core operation in neural networks), a GPU can be 10-100× faster than a CPU.\n\nCUDA is NVIDIA's programming framework for GPUs. When you \"install PyTorch with CUDA,\" you're installing the bridge that lets PyTorch send computations to your NVIDIA GPU. Without CUDA, PyTorch falls back to the CPU, which works but is much slower for non-trivial models.\n\nPractical reality:\n• Training a serious neural network without a GPU is painful — easily 10× to 100× slower than with one.\n• For learning and small projects, Google Colab gives you free GPU access in a browser. Use this before buying hardware.\n• Renting cloud GPUs (AWS, Lambda Labs, RunPod, vast.ai) is the standard way to do real training. Costs $0.50-$5/hour depending on the GPU.\n• Apple Silicon (M1/M2/M3/M4) Macs have a different acceleration system called MPS that PyTorch supports.\n\nIn your PyTorch code, sending a tensor to GPU looks like `tensor.to('cuda')` or `tensor.cuda()`. Forgetting to move all your tensors and your model to the GPU is one of the most common beginner errors — you'll get a confusing error like \"expected all tensors on same device.\" ",
    related: ["Tensor", "Inference"],
  },
  {
    id: "g_autograd", phase: 2, term: "Autograd",
    short: "PyTorch's automatic differentiation system. It records operations and computes gradients automatically.",
    long: "Before autograd, building a new neural network architecture meant manually deriving the gradient equations on paper for every layer — calculus homework, basically. Then you'd implement those gradients yourself in code. Error-prone and tedious. Autograd makes all that go away.\n\nHere's the workflow. You create tensors with a flag that says \"track my operations\": `x = torch.tensor([2.0], requires_grad=True)`. You then do math: `y = x * x + 3*x`. PyTorch silently records every operation in a graph behind the scenes. When you call `y.backward()`, PyTorch walks that graph backwards and fills in `x.grad` with the gradient — in this case, `2x + 3`, evaluated at x=2, which is 7.\n\nFor neural networks, you do the same thing but with millions of parameters. You don't have to know what the gradient equations look like. You just define your model architecture, run a forward pass, compute a loss, call `.backward()`, and PyTorch fills in the gradients for every weight automatically.\n\nThis is one of the most under-appreciated breakthroughs in deep learning. Autograd is what lets researchers prototype new architectures in hours instead of weeks.",
    related: ["Backpropagation", "Tensor"],
  },
  {
    id: "g_optimizer", phase: 2, term: "Optimizer",
    short: "The algorithm that takes gradients and decides how to update weights. SGD is classic; Adam is the modern default.",
    long: "The simplest optimizer is plain SGD (Stochastic Gradient Descent). It just does: new_weight = old_weight - (learning_rate × gradient). Take a step proportional to the slope, in the downhill direction. Done.\n\nBut plain SGD has problems. It can get stuck in narrow valleys, oscillate on bumpy surfaces, and need very careful learning-rate tuning. So smarter optimizers were invented:\n• SGD with momentum: like a ball rolling downhill, it builds up speed in consistent directions and dampens oscillation in noisy ones. Much more stable than plain SGD.\n• Adam: tracks running averages of both gradients and squared gradients, automatically adapting the learning rate per-parameter. It often \"just works\" with default settings, which is why it became the default for deep learning.\n• AdamW: a refinement of Adam that handles weight decay (a form of regularization) more correctly. The current default for training Transformers and large models.\n\nPicking an optimizer is usually one of the first lines of code you write when training a model: `optimizer = torch.optim.AdamW(model.parameters(), lr=1e-4)`. AdamW with a learning rate around 0.0001 is a reasonable default for many problems.",
    related: ["Gradient Descent", "Learning Rate"],
  },
  {
    id: "g_dataloader", phase: 2, term: "DataLoader",
    short: "A PyTorch utility that handles the boring logistics of feeding data: batching, shuffling, parallel loading.",
    long: "The pattern looks like this. First you write a Dataset class that knows how to load one example: \"given index 47, return the 47th image and its label.\" Then you wrap it in a DataLoader with your batch size and other settings. Then in your training loop you just write `for batch in dataloader: ...` and PyTorch handles everything else.\n\nWhat \"everything else\" includes: chunking your dataset into batches of the size you specified; shuffling the order each epoch (which dramatically improves training quality); spinning up multiple worker processes to load data in parallel while the GPU is busy with the previous batch (so you don't bottleneck on disk reads); collating individual samples into proper tensor batches.\n\nFor small datasets you can use simple defaults. For large datasets where loading is slow, tuning DataLoader parameters (num_workers, pin_memory, prefetch_factor) can dramatically speed up training. Many training jobs are bottlenecked by data loading, not by GPU compute.",
    related: ["Tensor", "Epoch / Batch"],
  },
  {
    id: "g_train_eval", phase: 2, term: "model.train() / model.eval()",
    short: "Mode switches that change how Dropout and BatchNorm behave between training and inference. Forgetting them = subtle bugs.",
    long: "Why does mode matter? A few layer types behave differently during training vs. inference. The two big ones are:\n• Dropout: during training, randomly zeros out a fraction of activations to prevent overfitting. During inference, it's a no-op (all neurons participate). If you forget to switch to eval mode, dropout keeps firing during inference and your predictions get randomly corrupted.\n• BatchNorm: during training, normalizes activations using statistics from the current batch. During inference, uses stored running averages instead. If you forget to switch, BatchNorm uses the test batch's stats, which gives wrong results.\n\nUsage: call `model.train()` before your training loop, and `model.eval()` before evaluating or doing inference. It's a one-line change but the bugs from forgetting it can be brutal because the model still \"works\" — it just gives subtly wrong outputs. You wonder why your evaluation accuracy is mysteriously bad, and the cause is one missing line.\n\nCombined with `torch.no_grad()` (which disables gradient tracking during inference, saving memory and time), the standard inference setup is: `model.eval(); with torch.no_grad(): predictions = model(inputs)`.",
    related: ["Dropout", "Batch Normalization"],
  },
  {
    id: "g_checkpoint", phase: 2, term: "Checkpoint",
    short: "A saved snapshot of model weights you can reload later. Essential for long training runs.",
    long: "Imagine you've been training a model for 18 hours when your laptop crashes, your cloud GPU goes down, or the power flickers. Without checkpoints, you lose everything. With checkpoints saved every hour, you lose at most an hour of progress. They also let you resume training later, fine-tune further from a good state, or deploy a particular version of the model.\n\nThe basic save/load pattern in PyTorch:\n• Save: `torch.save(model.state_dict(), 'checkpoint.pt')`\n• Load: `model.load_state_dict(torch.load('checkpoint.pt'))`\n\nThat saves just the weights. For a more complete checkpoint (which lets you resume training mid-run), you also save the optimizer state, the current epoch number, and the learning rate scheduler state. A typical training loop saves a checkpoint at the end of every epoch, plus an \"all-time best\" checkpoint whenever validation loss reaches a new low.\n\nWhen sharing models with others (or deploying to production), a clean final checkpoint is the artifact you ship. Hugging Face, the model hub ecosystem, is essentially a giant collection of shared checkpoints that anyone can download and use.",
    related: ["Optimizer", "Hugging Face: Hub & Spaces"],
  },
  {
    id: "g_dropout", phase: 2, term: "Dropout",
    short: "A regularization trick: randomly turn off neurons during training to prevent overfitting.",
    long: "During each forward pass in training, dropout randomly picks a fraction of neurons (say 30%) and sets their outputs to zero — they contribute nothing for that one pass. The dropped neurons change each pass, so the network can't rely on any particular neuron always being there. It's forced to learn redundant, robust representations where information is spread across many neurons rather than concentrated in a few.\n\nThe analogy: imagine a basketball team. If the coach only ever lets the star player handle the ball, the team falls apart when the star is injured. Instead, the coach makes random players sit out each practice so everyone learns to handle the ball, pass, defend. Result: a more robust team. Dropout is the coach. Neurons are the players.\n\nAt inference time, dropout is turned off — all neurons participate fully. Because each neuron was trained to function well even when others were absent, the full network on inference is like an \"ensemble\" of all the sub-networks dropout simulated during training. This averaging effect is a big part of why dropout improves generalization.\n\nTypical dropout rates are 0.1 to 0.5. Higher rates regularize harder but may make training slower. Modern Transformer-based models (like LLMs) typically use lower rates (0.1) than older architectures.",
    related: ["Overfitting", "Regularization"],
  },
  {
    id: "g_batchnorm", phase: 2, term: "Batch Normalization",
    short: "Normalizes a layer's inputs across a mini-batch. Dramatically stabilizes and speeds up training.",
    long: "The problem it solves: in a deep network, the inputs to each layer can shift wildly during training as earlier layers' weights change. This is called \"internal covariate shift\" — every layer is constantly chasing a moving target. Training is slow and unstable.\n\nBatchNorm's solution: for each layer, take the activations across a mini-batch, subtract the mean, divide by the standard deviation. Now the inputs to the next layer are nicely centered and scaled, regardless of what earlier layers are doing. (BatchNorm also has learnable scale and shift parameters so the network can undo the normalization if it's counterproductive — but in practice, the normalization helps.)\n\nEffects of BatchNorm: training converges much faster, you can use 10× larger learning rates without explosions, the network is less sensitive to weight initialization, and you often get a small regularization benefit too.\n\nA close cousin is Layer Normalization (LayerNorm), which normalizes across features within a single example instead of across the batch. LayerNorm is the variant used in Transformers because it works better with variable-length sequences and small batches. Pretty much every modern LLM uses LayerNorm or a slight variant called RMSNorm.",
    related: ["Dropout", "Regularization"],
  },
  {
    id: "g_transformer", phase: 3, term: "Transformer",
    short: "The architecture behind every modern LLM (GPT, Claude, Gemini, LLaMA). Built around 'attention' instead of recurrence.",
    long: "Introduced in 2017 in a paper titled \"Attention Is All You Need,\" Transformers changed everything.\n\nBefore Transformers, the dominant way to process sequences (like sentences) was Recurrent Neural Networks (RNNs), which read input one word at a time, left to right, carrying along a hidden state. This worked but was slow (can't parallelize), and struggled to remember things from far back in the sequence.\n\nTransformers threw out the sequential processing entirely. Instead, they use a mechanism called \"self-attention\" that lets every word in the sequence look at every other word simultaneously, in parallel, and decide which ones are relevant. This is dramatically faster on modern GPUs (everything runs in parallel) and dramatically better at capturing long-range relationships in text.\n\nThree flavors of Transformer exist:\n• Encoder-only (like BERT): takes in text, produces representations. Good for classification, search.\n• Decoder-only (like GPT and Claude): generates text one token at a time, each token attending to previous tokens. Good for chat, writing, reasoning.\n• Encoder-decoder (like T5): combines both. Good for translation, summarization.\n\nModern LLMs are decoder-only Transformers scaled up enormously — billions of parameters, trained on trillions of tokens. The architecture itself is remarkably simple given what it can do; the magic is in scale and training.",
    related: ["Attention", "Tokenization", "Embedding"],
  },
  {
    id: "g_attention", phase: 3, term: "Attention / Self-Attention",
    short: "The mechanism that lets each word in a sentence figure out which other words are most relevant to its meaning.",
    long: "The classic example: in the sentence \"The animal didn't cross the street because it was too tired,\" what does \"it\" refer to? You and I instantly know \"it\" means \"the animal.\" But how does a model figure that out? Attention.\n\nWhen the model processes the word \"it,\" self-attention compares \"it\" against every other word in the sentence, computes a score for how relevant each one is, and uses those scores to build a context-aware representation of \"it\" that incorporates information from \"animal\" most strongly. By the time this processing is done, the model's internal representation of \"it\" has absorbed the meaning of \"animal.\"\n\nThe mechanics: each word generates three vectors — a Query (what am I looking for?), a Key (what do I represent?), and a Value (what info do I contribute?). Each word's Query is compared (dot product) against every other word's Key to compute relevance scores. Those scores are normalized via softmax into weights that sum to 1. The weighted sum of all the Values gives the context-aware representation.\n\n\"Self-attention\" specifically means a sequence attending to itself. Modern Transformers also use \"multi-head attention\" — running this whole process multiple times in parallel with different learned projections, capturing different kinds of relationships (syntactic, semantic, positional).\n\nThis is the technical heart of \"Attention Is All You Need\" — once you have attention, you don't need recurrence or anything else to process sequences well.",
    related: ["Transformer", "Query, Key, Value (Q/K/V)"],
  },
  {
    id: "g_qkv", phase: 3, term: "Query, Key, Value (Q/K/V)",
    short: "The three vectors derived from each token in attention. Like a soft database lookup happening inside the network.",
    long: "The database analogy. In a regular database, you have keys and values (a phone book has names as keys, phone numbers as values). To look something up, you submit a query that exactly matches a key, and you get back the corresponding value.\n\nAttention does the same thing, but soft. Instead of exact matching, it matches by similarity. Each token says: \"Here's my Query vector — what am I looking for?\" Every other token offers: \"Here's my Key — this is what I contain or represent.\" The model computes how well each Query matches each Key (via dot product). Then for each Query, it returns a weighted blend of all the Values, with stronger weights for the better-matched Keys.\n\nA concrete example: when processing the verb \"running\" in \"the cat is running,\" its Query might be looking for \"what is the subject?\" The Key of \"cat\" would have high similarity to that Query. The Value of \"cat\" (its semantic content — animal, four legs, etc.) gets pulled into the representation of \"running\" with high weight.\n\nQ, K, and V are not magical inherent properties of the words. They are computed by multiplying the word's embedding by three different learned weight matrices (W_Q, W_K, W_V). The model learns what to put in each during training. Different attention heads learn different W_Q/W_K/W_V matrices, so they end up looking for different kinds of relationships.",
    related: ["Attention"],
  },
  {
    id: "g_token", phase: 3, term: "Token / Tokenization",
    short: "Tokens are the chunks of text language models process — usually pieces of words. Tokenization splits text into them.",
    long: "The naive approach would be one token per word. That has problems: huge vocabulary (every variation of every word, plus all the names, places, typos), and you can't handle words you've never seen. The naive character-by-character approach has the opposite problem: too granular, hard to learn meaningful patterns.\n\nModern tokenizers split text into \"subwords\" using algorithms like Byte-Pair Encoding (BPE). Common words become single tokens; rare or long words get broken into pieces. For example:\n• \"cat\" → ['cat'] (one token)\n• \"running\" → ['run', 'ning'] (two tokens)\n• \"antidisestablishmentarianism\" → ['ant', 'idis', 'establish', 'ment', 'arian', 'ism'] (six tokens)\n\nWhy this matters in practice:\n• Token count = cost. LLM API pricing is per token. Long words cost more.\n• Token count = context. The model's \"context window\" is measured in tokens, so a 4,000-token window holds about 3,000 English words.\n• Token boundaries can cause weird behaviors. The model sees ['Mike', ' '] (with space prefix) as different from ['Mike'] without it. This is a common source of subtle bugs in prompt engineering.\n\nYou can use online tools like OpenAI's tokenizer to see how any text gets tokenized. It's a useful intuition check.",
    related: ["Embedding", "Context Window"],
  },
  {
    id: "g_embedding", phase: 3, term: "Embedding",
    short: "A list of numbers representing the meaning of something (word, sentence, image) in a learned space where similar things are near each other.",
    long: "The simplest example. Suppose every word in English gets converted to a 300-number list. The word \"cat\" might be [0.2, -0.5, 0.7, ..., 0.1]. \"Dog\" might be [0.3, -0.4, 0.6, ..., 0.2] — close to cat. \"Spaceship\" might be [-0.8, 0.9, -0.1, ..., 0.5] — far from both. The model learns these vectors during training so that semantically related things are close in this space.\n\nThis sounds abstract until you see what it enables:\n• Search. Embed all your documents, embed a search query, find documents whose embeddings are nearest. This is \"semantic search\" — finds documents about the right topic even if they don't share keywords.\n• Recommendations. Embed users and items in the same space. Recommend items whose embeddings are near the user's embedding.\n• Classification. Train a small classifier on top of embeddings rather than raw text. Tiny dataset becomes enough.\n• Retrieval-augmented generation. Embed your knowledge base, retrieve relevant chunks at query time, feed them to an LLM (see RAG).\n\nIn a Transformer, the very first layer is an \"embedding layer\" that converts each token ID to a vector. The whole rest of the network operates on embeddings. Sentence-level embeddings (from models like sentence-transformers, OpenAI's text-embedding-3, Cohere embeddings) are the workhorse of modern semantic search and RAG.",
    related: ["Tokenization", "Vector Database", "RAG"],
  },
  {
    id: "g_context_window", phase: 3, term: "Context Window",
    short: "The max tokens an LLM can process at once. GPT-2 had 1024. Modern models have 100K to 2M+.",
    long: "The context window is the model's working memory. Everything you want it to consider — system prompt, instructions, retrieved documents, conversation history, the user's current message, and the response it's generating — has to fit inside it.\n\nHistorical context windows: GPT-2 (2019) had 1,024 tokens, about 750 words. GPT-3 (2020) had 2,048. GPT-4 launch had 8,192. Today, top models have 128,000 to 2,000,000+ tokens. Claude has had 200K context for a while, with experimental models pushing further.\n\nWhat does this enable in practice? A 128K context fits roughly 300 pages of text. So you can paste an entire book chapter, a long codebase, or your full company handbook and have the model reason over all of it at once. RAG (described later) becomes less critical as windows grow, since you can sometimes just stuff everything in.\n\nWhy aren't all models infinite-context then? Because attention's compute cost grows quadratically with context length — doubling the window quadruples the compute. Longer windows also use much more memory during inference (the \"KV cache\" stores past attention state and grows linearly with context). And empirically, models often perform worse on info that's buried deep in long contexts (\"lost in the middle\"). Many tricks (sparse attention, sliding-window attention, retrieval) help, but it's still an active research area.",
    related: ["Tokenization", "Attention"],
  },
  {
    id: "g_foundation", phase: 3, term: "Foundation Model",
    short: "A large model trained once on huge general data, then adapted to many tasks. The 'base layer' modern AI is built on.",
    long: "Before foundation models, you'd typically train a fresh model from scratch for each specific task — one for spam detection, one for sentiment analysis, one for translation. Each required its own labeled dataset, its own training run, its own engineering. Slow and expensive.\n\nFoundation models flipped this. Train one massive, general-purpose model (GPT, Claude, LLaMA, Gemini) on a huge swath of internet data. Then adapt that single model to do many specific tasks via prompting, fine-tuning, or retrieval. The same Claude that writes poetry can also debug your code, answer questions about your medical records, and translate Spanish — all without retraining.\n\nExamples of foundation models you'll encounter:\n• Language: GPT-4/5, Claude 3/4, Gemini, LLaMA 3, Mistral\n• Vision: CLIP, DINOv2, SAM (Segment Anything)\n• Multimodal: GPT-4o, Claude with vision, Gemini, LLaVA\n• Audio: Whisper (speech-to-text), AudioLM\n• Code: Codex, Claude Code, DeepSeek Coder\n\nThe term \"foundation\" is meant to evoke the building metaphor: these models are the foundation other AI applications get built on top of. Almost every AI product you use is a thin wrapper around a foundation model — adding a custom UI, prompts, retrieval, and tools.\n\nThis is also why \"the AI race\" is mostly about who can build the best foundation models. Whoever has the strongest foundation gets the strongest applications built on top.",
    related: ["Pretraining", "Fine-tuning"],
  },
  {
    id: "g_pretraining", phase: 3, term: "Pretraining",
    short: "The first, most expensive phase of building a foundation model: learning from trillions of tokens by predicting the next token.",
    long: "The setup. You take trillions of tokens of text scraped from the web, books, code, and other sources. For each chunk, you train the model to predict what word comes next, given the previous words. That's it. No labels, no supervision, no human-curated dataset — just \"learn to continue text.\" This is \"self-supervised\" because the labels (the next token) come from the data itself.\n\nThe result is a \"base model.\" It has learned a remarkable amount about language, reasoning, facts, code, and the world — all by trying to predict the next word over and over. But the base model isn't yet useful as a chatbot: it'll happily continue your prompt as if it's part of a random web page rather than answering you. Making it actually conversational requires fine-tuning and RLHF.\n\nPretraining is what costs the millions of dollars. Modern LLMs require thousands of GPUs running for weeks or months. This is why almost no one trains base models from scratch — instead, app developers start from pretrained models (LLaMA, Mistral, etc.) and add task-specific tuning on top. Hugging Face is essentially a hub for sharing pretrained models.\n\nA useful intuition: pretraining is to LLMs what childhood is to humans — years of absorbing enormous amounts of information through a simple objective (paying attention to the world), forming the foundation of everything that comes later.",
    related: ["Foundation Model", "Fine-tuning", "RLHF"],
  },
  {
    id: "g_finetune", phase: 3, term: "Fine-tuning",
    short: "Continuing to train a pretrained model on a smaller, task-specific dataset to adapt its behavior.",
    long: "Suppose you have a pretrained LLM that knows English well, but you want it to be specifically good at writing legal contracts in your law firm's house style. You don't need to train a model from scratch (insanely expensive). Instead, you take a pretrained base, gather a few thousand examples of contracts your firm has produced, and continue training the model on those examples. The pretrained knowledge stays largely intact, but the model's outputs shift toward your style.\n\nFine-tuning enables: domain specialization (medical, legal, financial), style adaptation (sound like our brand), task customization (extract data in our specific format), and behavior changes (always respond in JSON, always ask follow-up questions).\n\nModern fine-tuning often uses parameter-efficient methods like LoRA that only adjust a tiny subset of weights, making fine-tuning cheap (a few dollars on a single GPU instead of thousands of dollars on clusters). Hugging Face's Trainer API makes this surprisingly few lines of code — sometimes 30 lines is enough to fine-tune a 7B model.\n\nWhen NOT to fine-tune: if a good system prompt + few-shot examples solves your problem, that's almost always faster, cheaper, and easier to iterate on than fine-tuning. Fine-tune only when prompt engineering hits a ceiling.",
    related: ["Pretraining", "LoRA", "Zero-shot / Few-shot"],
  },
  {
    id: "g_rlhf", phase: 3, term: "RLHF",
    short: "Reinforcement Learning from Human Feedback. The technique that turned base LLMs into helpful chat assistants.",
    long: "The problem RLHF solves: a pretrained base model has seen lots of internet text, but the internet is full of low-quality, unhelpful, and sometimes harmful content. The model has learned to predict ALL of it, indiscriminately. We want it to specifically generate helpful, honest, harmless responses — not random internet content. How do we teach it that?\n\nThe three-stage RLHF recipe (simplified):\n1. Supervised fine-tuning — humans write good demonstration responses to many prompts. Fine-tune the model on those.\n2. Reward model — humans rank pairs of model outputs (response A vs B: which is better?). Train a separate model to predict those human preferences.\n3. Reinforcement learning — use the reward model as a \"judge\" and train the LLM via reinforcement learning (typically PPO) to generate responses that score high on the reward model.\n\nResult: a model that responds helpfully, refuses harmful requests, admits when it doesn't know, and generally feels like talking to a thoughtful assistant rather than a random text continuation engine.\n\nA simpler modern alternative is DPO (Direct Preference Optimization), which skips the explicit reward model and uses preference data directly. Most current open-weight chat models are trained with some variant of SFT + DPO or SFT + RLHF.",
    related: ["Fine-tuning", "Pretraining"],
  },
  {
    id: "g_few_shot", phase: 3, term: "Zero-shot / Few-shot",
    short: "How many examples you give a model before asking it to do a task. Few-shot is dramatically more reliable than zero-shot.",
    long: "Zero-shot means giving no examples at all — just describe the task and ask the model to do it. \"Translate this sentence to French: 'The cat is sleeping.'\" The model has to figure out what you want from the instruction alone. Modern LLMs are often surprisingly good at zero-shot, because they've seen similar tasks during pretraining.\n\nFew-shot means including a handful of examples in your prompt to show what you want. Like: \"Translate English to French. Examples: 'hello' → 'bonjour', 'goodbye' → 'au revoir', 'thank you' → 'merci'. Now translate: 'The cat is sleeping.'\" The examples function as a mini-training session inside the prompt itself. The model picks up the pattern and applies it.\n\nFew-shot is often dramatically more reliable than zero-shot, especially for tasks with specific output formats. If you want the model to extract information into a particular JSON structure, showing 2-3 examples will usually beat any amount of careful instruction-writing.\n\nA practical rule of thumb: start with zero-shot. If results are spotty, add 2-3 few-shot examples covering edge cases. If still spotty, consider fine-tuning. Few-shot is much cheaper than fine-tuning and faster to iterate on, so try it first.\n\nRelated: \"one-shot\" (exactly one example) sits between zero-shot and few-shot. \"N-shot\" generalizes — \"5-shot\" means five examples. Most few-shot prompting uses 2-10 examples because that's enough to convey patterns without burning too many tokens.",
    related: ["Prompt Engineering", "Fine-tuning"],
  },
  {
    id: "g_hallucination", phase: 3, term: "Hallucination",
    short: "When an LLM generates information that sounds plausible but is factually wrong. Central problem in deploying LLMs.",
    long: "Why does it happen? LLMs are fundamentally trained to produce plausible text — text that statistically resembles what humans write. They're not trained to be truthful per se. If a question's answer wasn't in their training data, or they don't have a clear pattern to draw on, they often just generate something that \"sounds like\" an answer.\n\nA classic example: ask a model to give you a list of references for a research paper, and it might cite plausible-looking academic papers with real authors' names — but the papers don't actually exist. The titles sound right, the journals exist, the authors write in similar fields. But the specific paper is invented.\n\nOther common hallucinations: making up API methods that don't exist; inventing historical facts; generating fake quotes attributed to real people; confidently asserting wrong dates and numbers.\n\nHow to fight hallucinations:\n• Retrieval-augmented generation (RAG): ground the model in real documents.\n• Tool use: let the model call a real database, search engine, or calculator.\n• Lower temperature: reduces creative fabrication.\n• Ask for sources: prompt the model to cite specific evidence.\n• Verification step: have a second model check the first model's claims.\n• Prompt engineering: explicit instructions like \"If you don't know, say 'I don't know' rather than guessing.\"\n\nHallucination is especially dangerous when the model is confidently wrong and the user lacks expertise to verify. Always treat LLM outputs as drafts to be checked, not as authoritative answers.",
    related: ["RAG", "Temperature", "Agent / Tool Use"],
  },
  {
    id: "g_multimodal", phase: 3, term: "Multimodal",
    short: "Models that handle multiple input types — text, images, audio, video — in a single unified system.",
    long: "The progression: early LLMs (GPT-2, GPT-3) were text-only. Then came image-to-text models (CLIP, BLIP). Then text-to-image (DALL-E, Stable Diffusion). Now, top-tier models (GPT-4o, Claude with vision, Gemini) handle text, images, and often audio in a single unified model. Some can output multiple modalities too — generating images, music, or speech.\n\nHow it works at a high level. Each input type gets encoded into the same \"embedding space\" (a shared vector representation). An image is processed by an image encoder into vectors that look similar to how text vectors look. The Transformer then processes them all together as a unified sequence. This lets the model reason about images and text jointly.\n\nPractical examples:\n• Show a photo of your fridge contents, ask \"what can I cook tonight?\" and get recipe suggestions.\n• Upload a chart from a paper, ask the model to explain the trend.\n• Speak to the model and have it speak back (voice mode).\n• Show a code screenshot and ask for help debugging it.\n• Give a model a video and ask \"what happens here?\"\n\nMultimodal capability is rapidly becoming standard. A few years ago, \"can it see images?\" was a special feature. Today it's an expectation. Tomorrow, models will likely handle more modalities (3D, sensor data, robot actions) routinely.\n\nFor your chess trainer, multimodal opens interesting doors: instead of parsing PGN, the user could photograph a position on a real board and have the model analyze it directly.",
    related: ["Foundation Model", "Embedding"],
  },
  {
    id: "g_rag", phase: 3, term: "RAG (Retrieval-Augmented Generation)",
    short: "Combining a retrieval step (fetch relevant docs) with generation (LLM answers using those docs). Dominant pattern for AI over private data.",
    long: "Why RAG exists. LLMs have two big knowledge problems. (1) Their knowledge is frozen at training time, so they don't know about events after their cutoff. (2) They've never seen your private data — your company docs, your codebase, your emails. Fine-tuning to inject this knowledge is expensive and brittle. RAG is the cheaper, more flexible answer.\n\nThe pipeline:\n1. Take your knowledge base — say, 10,000 internal company documents. Split each into chunks.\n2. Run each chunk through an embedding model to get a vector. Store all vectors in a vector database.\n3. When the user asks a question, embed the question with the same model.\n4. Find the K most similar chunks in the vector database (cosine similarity).\n5. Stuff those chunks into the LLM's prompt as context: \"Here's some relevant info: [chunks]. Now answer this question: [question].\"\n6. The LLM produces a grounded answer.\n\nA concrete example. The user asks \"What's our company's PTO policy?\" Without RAG, the LLM has to guess (and might hallucinate). With RAG, the system retrieves the actual PTO policy doc, hands it to the LLM, and the answer is grounded in your real policy.\n\nPros: doesn't require fine-tuning, easy to update (just add docs to the DB), works with any LLM, transparent about its sources. Cons: depends heavily on retrieval quality (bad retrieval = bad answers), can struggle with questions that require synthesizing across many documents.\n\nTools you'll encounter: Pinecone, Weaviate, Chroma, pgvector, FAISS for the vector DB; LangChain or LlamaIndex for orchestration; sentence-transformers or OpenAI/Cohere for embeddings.",
    related: ["Embedding", "Vector Database", "Hallucination"],
  },
  {
    id: "g_temperature", phase: 3, term: "Temperature",
    short: "Sampling parameter that controls randomness. 0 = deterministic. 0.7 = creative writing default. 1.5+ = very chaotic.",
    long: "What's actually happening. After processing your prompt, the LLM produces a probability distribution over all possible next tokens — like saying \"there's a 40% chance the next word is 'because,' a 25% chance it's 'since,' a 10% chance it's 'though,' and small probabilities for many others.\" Temperature controls how this distribution gets sampled from.\n\n• Temperature = 0: always pick the most likely token. Output is deterministic — same prompt always gives the same output. Use for factual extraction, code generation, anything where consistency matters.\n• Temperature = 0.7: standard creative writing default. The most likely tokens dominate but lower-probability ones occasionally win. Outputs vary across runs.\n• Temperature = 1.0: sample directly from the model's predicted distribution. More variety, more creativity.\n• Temperature = 1.5+: flatten the distribution further; even unlikely tokens appear sometimes. Outputs get strange and creative; risk of losing coherence.\n\nA practical example. Ask a model \"What's 2+2?\" at temperature 0 — it'll say \"4\" every time. At temperature 1.5, it might still usually say \"4\" but occasionally produce nonsense or unrelated content because the sampling is too noisy.\n\nFor chat applications, 0.5–0.8 is a common sweet spot — varied enough to feel natural, controlled enough to stay coherent. For factual tasks or code, lower (0.0–0.3). For brainstorming or creative writing, higher (0.8–1.2).",
    related: ["Hallucination"],
  },
  {
    id: "g_api", phase: 4, term: "API / Endpoint",
    short: "An API is how software talks to other software. An endpoint is a specific URL within an API. Most production AI happens via APIs.",
    long: "When you \"use the Claude API,\" you're sending requests to Anthropic's endpoints. You don't run the model on your laptop — you send your prompt to Anthropic, OpenAI, or Google's servers, and they run the model and send back the response. This is the dominant deployment pattern for large foundation models.\n\nThe mechanics in plain terms:\n• You make an HTTPS request to a specific URL (the endpoint), like https://api.anthropic.com/v1/messages.\n• You include your API key (proves you're authorized) and your prompt (in JSON format).\n• The server processes your request and sends back a JSON response with the model's output.\n• You're charged based on how many tokens went in and out.\n\nMost APIs follow REST conventions: GET to retrieve, POST to create, specific URLs for specific actions. The Claude API has endpoints for sending messages, listing models, batching requests, etc.\n\nWhen you build with FastAPI (mentioned in the roadmap), you're going the other direction — creating your OWN API endpoints that other software can call. Your chess trainer's \"POST /analyze\" endpoint accepts a PGN game, runs it through your model, and returns annotations. From the client's perspective, your API works just like Anthropic's: send JSON, get JSON back.\n\nAPI keys are sensitive — anyone with your key can spend your money. Never commit them to git. Use environment variables or secret management services. This is one of the easiest ways to accidentally rack up a big cloud bill.",
    related: ["Inference", "Latency vs Throughput"],
  },
  {
    id: "g_inference", phase: 4, term: "Inference",
    short: "Using a trained model to make predictions. Different concerns from training: speed, cost, latency.",
    long: "Training happens once (or rarely). It's expensive: lots of GPUs, days or weeks, big memory needs, complex distributed setups. Inference happens every time a user makes a request — millions of times — and needs to be fast and cheap.\n\nProduction inference is its own field with lots of optimizations:\n• Batching: serve multiple users' requests together to better utilize the GPU.\n• KV caching (LLMs only): cache attention computations across tokens so generating each new token is cheap. Without this, LLM generation would be 100× slower.\n• Quantization: smaller models run faster.\n• Distillation: train a small \"student\" model to mimic a big \"teacher\" model. The student is much faster.\n• Specialized hardware: TPUs, custom inference chips (Groq, Cerebras), and optimized serving frameworks (vLLM, TGI, TensorRT-LLM).\n\nFor a typical app developer using an API like Anthropic's Claude or OpenAI's GPT, you don't worry about most of this — the provider handles it. But understanding inference helps when designing apps: latency budgets, cost per request, batching strategies, when to prefer smaller local models.\n\nFor your chess trainer, the inference question is \"for each move, what does it cost in time and money to get a coaching annotation?\" That cost multiplied by users multiplied by moves is your operating budget. Get it wrong and the product isn't viable.",
    related: ["Quantization", "Distillation", "Latency vs Throughput"],
  },
  {
    id: "g_latency", phase: 4, term: "Latency vs Throughput",
    short: "Latency = time per request. Throughput = requests per second. They often trade off against each other.",
    long: "Latency is how long a single request takes from start to finish — the time between \"user clicks send\" and \"user sees response.\" Measured in milliseconds or seconds. Low latency = the system feels fast.\n\nThroughput is how many requests the system can handle per unit of time — requests per second, or tokens per second for LLMs. Measured as a rate. High throughput = the system can serve many users.\n\nThe restaurant analogy: latency is how long YOU wait for your meal. Throughput is how many meals the restaurant serves per hour. A fast-casual place has low latency (your food is up in 5 minutes) and moderate throughput. A formal restaurant has high latency (45 minutes per meal) but much lower throughput.\n\nThese metrics often pull in opposite directions:\n• Bigger batches → higher throughput (GPU works on many requests simultaneously, more efficient) but higher latency (your specific request waits in line).\n• Smaller batches / one at a time → lower latency for individual requests but lower overall throughput.\n• Streaming (showing tokens as they're generated) → \"perceived latency\" feels lower because users see progress immediately.\n\nFor your chess trainer, this matters when you scale. Analyzing one game might take 8 seconds (acceptable latency). But if 1,000 users submit games simultaneously and your system can only do 5 per second (throughput), most users wait 3+ minutes. You either need more compute, better batching, or a queue system.\n\nLLM APIs publish both metrics. Anthropic, OpenAI, and others advertise \"time to first token\" (latency) and \"tokens per second\" (throughput) as key benchmarks.",
    related: ["Inference", "API / Endpoint"],
  },
  {
    id: "g_quantization", phase: 4, term: "Quantization",
    short: "Reducing the precision of model weights (e.g., float32 → int8) to shrink size and speed up inference.",
    long: "The setup. By default, model weights are stored as 32-bit floating-point numbers (float32) — each weight takes 4 bytes. A 7-billion-parameter model in float32 takes 28 GB just for weights. That doesn't fit on consumer GPUs. Quantization compresses each weight into fewer bits.\n\nCommon precisions:\n• float16 / bfloat16 — 16 bits per weight, half the size. Almost identical quality to float32. Standard for inference. Cuts the 7B model to 14 GB.\n• int8 — 8 bits per weight. Cuts to 7 GB. Tiny quality drop in most cases.\n• int4 (Q4) — 4 bits per weight. Cuts to 3.5 GB. Visible but often acceptable quality drop. This is what lets you run a 7B model on a laptop.\n\nThe reason this works at all is that neural networks are surprisingly robust to precision loss — most of the information is in the relative sizes of weights, not their exact values. You can chop off most of the precision bits and the model still works.\n\nCommon formats you'll see: GGUF (used by llama.cpp for local inference), GPTQ (popular for GPU inference), AWQ (newer, often better quality). Tools like Ollama and LM Studio bundle quantized models so you can download and run a 7B chat model on a regular laptop in two clicks.\n\nTradeoff to remember: quantization usually doesn't affect training. It's an inference-time optimization. If you need the model to learn, train in higher precision first, then quantize for deployment.",
    related: ["Inference"],
  },
  {
    id: "g_distillation", phase: 4, term: "Distillation",
    short: "Training a small 'student' model to mimic a large 'teacher' model. Result: a much smaller, faster model with most of the capability.",
    long: "The intuition. Suppose you have a brilliant 70-billion-parameter model that gives great answers but is expensive and slow to run. Most of its capacity is overkill — for a specific use case (say, customer support), maybe a 1-billion-parameter model could do the job if it knew exactly what to do. Distillation is how you transfer the right knowledge from big model to small one.\n\nThe recipe:\n1. Run the big teacher model on lots of inputs, collect its outputs.\n2. Train a small student model to predict the same outputs given the same inputs.\n3. The student learns from the teacher's behavior. By the end, it reproduces the teacher's responses on similar inputs — much faster and cheaper.\n\nVariations: \"logit distillation\" makes the student match the teacher's full probability distribution, not just the final output. \"Response distillation\" matches just the generated text. Distillation is also how many \"small but smart\" open-source models get made — distill from a larger commercial model into a smaller open one.\n\nWhy this matters: distilled models are how you make AI affordable at scale. The big teacher costs $0.01 per request; the distilled student costs $0.0001. For an app with millions of requests, that 100× reduction makes the difference between a viable business and not.\n\nModern examples: GPT-4 → GPT-4 Turbo / GPT-4o-mini are partly distilled. Claude Haiku is a smaller, faster variant of Claude Sonnet. Many open-source \"small\" models are distilled from bigger siblings.",
    related: ["Inference", "Quantization"],
  },
  {
    id: "g_lora", phase: 4, term: "LoRA",
    short: "Low-Rank Adaptation. Fine-tunes a model by training tiny adapter matrices instead of all weights. Cheap, fast, swappable.",
    long: "The problem. Fine-tuning a 7-billion-parameter model the naive way means updating all 7 billion weights — requires lots of memory (need to store gradients and optimizer state for every weight) and is slow. Plus, every fine-tuned variant is now a full 14 GB copy, so you can't have many of them.\n\nLoRA's insight. Instead of updating the original weight matrices, LoRA freezes them entirely and adds tiny trainable \"adapter\" matrices on the side. These adapters are mathematically equivalent to a low-rank approximation of weight updates — so they capture most of what fine-tuning would have done, with a fraction of the parameters.\n\nConcrete numbers: a typical LoRA setup for a 7B model might add only a few million trainable parameters — maybe 0.1% of the original. Training runs on a single consumer GPU. The trained adapter file is tiny, often under 100 MB. You can store dozens of LoRAs and swap them in at runtime to switch the model's behavior.\n\nCommon use cases: personalize a model on a user's writing style, adapt to a domain, train a custom assistant persona, fine-tune a language model for a specific task. LoRA is the workhorse of practical fine-tuning today.\n\nQLoRA combines LoRA with 4-bit quantization of the base model, letting you fine-tune a 65B parameter model on a single 24 GB GPU. This made serious LLM fine-tuning accessible to individuals and small teams.",
    related: ["Fine-tuning", "Quantization"],
  },
  {
    id: "g_vector_db", phase: 4, term: "Vector Database",
    short: "A database optimized for storing embeddings and finding similar ones. The backbone of RAG and semantic search.",
    long: "What makes them different from traditional databases. A regular database (MySQL, Postgres) finds exact matches: \"WHERE name = 'Mike'.\" A vector database finds approximate nearest neighbors: \"find the 10 documents whose embeddings are closest to this query embedding.\" These are fundamentally different operations, requiring different indexing strategies.\n\nThe core trick is approximate nearest-neighbor search. Doing exact nearest-neighbor in high dimensions (say 1,536 dimensions) is slow once you have millions of vectors. Vector DBs use approximate algorithms like HNSW (Hierarchical Navigable Small World graphs) or IVF (Inverted File indices) that find very-likely-nearest neighbors orders of magnitude faster, with tiny accuracy losses.\n\nThe ecosystem:\n• Pinecone: cloud-hosted, fully managed, popular for production.\n• Weaviate: open source, can self-host or cloud.\n• Chroma: lightweight, easy local setup, great for development.\n• pgvector: extension to Postgres — turns your existing Postgres into a vector DB. Great for teams already on Postgres.\n• FAISS: library from Facebook, not a DB but often used as one. Very fast, used as the engine behind many other tools.\n\nFor a small project (under a million vectors), pgvector or Chroma is plenty. For production-scale RAG with billions of vectors and many concurrent users, dedicated managed services like Pinecone earn their keep.",
    related: ["Embedding", "RAG"],
  },
  {
    id: "g_hf", phase: 4, term: "Hugging Face: Hub & Spaces",
    short: "The central platform of the open-source AI ecosystem. Hosts models, datasets, and demo apps.",
    long: "If GitHub is the home of code, Hugging Face is the home of AI models.\n\nThree pieces of Hugging Face you'll use most:\n\nModel Hub. Hosts hundreds of thousands of pretrained models — LLaMA, Mistral, Stable Diffusion, BERT, Whisper, and countless community fine-tunes. Each model has a \"model card\" describing what it is, how to use it, and licensing terms. You download models with one line: AutoModel.from_pretrained(\"meta-llama/Llama-3-8b\"). This is where you get the foundation models you'll fine-tune and deploy.\n\nDatasets Hub. Same idea, but for training and evaluation datasets. Tens of thousands of curated datasets covering text, images, audio, code. Loading is one line: load_dataset(\"squad\"). Saves enormous time vs. hunting for and cleaning data yourself.\n\nSpaces. Free hosting for AI demos, with a free CPU tier (and paid GPU options). You can deploy a model with a Gradio or Streamlit interface and get a public URL like huggingface.co/spaces/your-name/your-app. This is ideal for showing off your project — much simpler than running your own cloud infrastructure.\n\nOther Hugging Face pieces you'll encounter: the Transformers library (Python package), Inference API (run hosted models without setting anything up), AutoTrain (no-code fine-tuning), Daily Papers (curated AI research feed).\n\nFor your roadmap, Hugging Face is central. You'll create an account in Phase 3, fine-tune a model using their tools, push it to the Hub with a model card, and deploy a Gradio app to Spaces. That whole pipeline becomes a portfolio piece any AI hiring manager can click and try.",
    related: ["Foundation Model", "Fine-tuning", "Open-Source vs Closed Models"],
  },
  {
    id: "g_open_closed", phase: 4, term: "Open-Source vs Closed Models",
    short: "Open models have downloadable weights (LLaMA, Mistral). Closed models are API-only (Claude, GPT-4). Each has tradeoffs.",
    long: "A crucial divide in modern AI: models with publicly downloadable weights (\"open\") vs. models you can only access through a paid API (\"closed\"). It shapes everything about how you build, what it costs, and what you can do.\n\nClosed models are the ones from Anthropic (Claude), OpenAI (GPT-4/5), and Google (Gemini in API form). The companies don't release the model weights. You access them only via API. Pros: usually the highest quality on most tasks; no infrastructure to manage; just pay-per-token. Cons: your data goes to their servers; you can't run offline; if they change or deprecate the model, your app's behavior changes; ongoing API costs.\n\nOpen models (sometimes called \"open-weight models\") have downloadable weights — Meta's LLaMA family, Mistral, DeepSeek, Qwen, many others. You can run them on your own hardware or rent GPUs to host them. Pros: full control and privacy, no per-token costs after setup, can fine-tune deeply, models don't disappear. Cons: you manage the infrastructure; typically slightly behind closed models on the frontier; serious deployment requires real engineering.\n\nA note on terminology: \"open-source\" technically means the source code, training data, and weights are all available. Most \"open\" LLMs only release weights — the data and full training recipe stay private. So they're \"open-weight\" rather than truly open-source. Models like OLMo and the original Pythia are exceptions.\n\nThe practical decision tree most people use: prototype with a closed API (fast, capable, no setup); when costs grow or privacy matters, evaluate open models; for very high volume or sensitive data, self-host an open model. Many production systems use both — a strong closed model for the hard cases, a cheap open model for routine ones.",
    related: ["Hugging Face: Hub & Spaces", "Foundation Model"],
  },
  {
    id: "g_prompt_eng", phase: 4, term: "Prompt Engineering",
    short: "The craft of writing inputs to LLMs that reliably produce the outputs you want. A real skill with huge impact.",
    long: "Why prompts matter so much. LLMs are extremely flexible — they can do many things — but they need to know which thing you want, in what format, with what constraints. A vague prompt gets a vague answer. A specific, structured prompt gets a specific, structured answer.\n\nKey techniques in your toolkit:\n• Be specific about format. \"Output a JSON object with keys 'summary' and 'tags'\" beats \"summarize this and tag it.\"\n• Few-shot examples. Showing 2-5 input/output examples in the prompt often beats lengthy instructions.\n• Chain-of-thought. Ask the model to think step by step before answering. Massive accuracy gains on math, logic, code review.\n• Role assignment. \"You are an expert chess coach reviewing a game\" primes the model toward relevant knowledge and tone.\n• Decomposition. Break complex tasks into chained smaller LLM calls (one prompt per subtask) rather than one giant prompt.\n• Constraint specification. State what NOT to do, what edge cases to handle.\n• Output structure. JSON schemas, markdown headers, XML tags — give the model a skeleton to fill in.\n\nA worked example. Bad prompt: \"review this chess game.\" Better prompt: \"You are an expert chess coach. The user is rated 1500 ELO. Review this game in PGN format. For each blunder (move where evaluation drops by 100+ centipawns), output: 1) the move number, 2) what the player played, 3) what they should have played, 4) the chess principle they violated. Keep each explanation under 50 words. Output as a JSON array.\"\n\nSame model, vastly different results.",
    related: ["Zero-shot / Few-shot", "Chain-of-Thought (CoT)"],
  },
  {
    id: "g_cot", phase: 4, term: "Chain-of-Thought (CoT)",
    short: "Prompting the model to show step-by-step reasoning before answering. Dramatically improves accuracy on math/logic.",
    long: "The simplest form is literally adding \"Let's think step by step.\" to the end of a prompt. Researchers discovered in 2022 that this single phrase dramatically improved LLM performance on math word problems and logic puzzles. Why? Because the model is now \"thinking out loud\" — generating intermediate steps that anchor and constrain the final answer. It's effectively spending more compute, and each step gives the model better context for the next.\n\nA worked example. Question: \"Roger has 5 tennis balls. He buys 2 cans of tennis balls. Each can has 3 tennis balls. How many tennis balls does he have now?\"\n\nDirect answer: model might say \"11\" (correct) or \"8\" (wrong, depending on the model). Chain-of-thought: \"Roger started with 5 balls. He bought 2 cans, each with 3 balls. So he got 2 × 3 = 6 new balls. 5 + 6 = 11.\" Almost always correct, with explicit reasoning you can verify.\n\nModern reasoning models (OpenAI's o1, o3, Claude with extended thinking, DeepSeek's R1) bake this in: they automatically do chain-of-thought internally before producing the visible answer, often using thousands of tokens of internal reasoning. You don't have to ask anymore — the model just thinks harder when needed.\n\nFor your apps: when accuracy matters more than speed, ask for chain-of-thought. For chat where users want quick answers, you might hide the reasoning and just show the conclusion. Modern models support both modes well.",
    related: ["Prompt Engineering"],
  },
  {
    id: "g_agent", phase: 4, term: "Agent / Tool Use",
    short: "An LLM that can call functions (tools) to take actions: search the web, run code, query a database. The basis of modern AI products.",
    long: "How it works mechanically. You define a set of tools the LLM can call, each with a description and a JSON schema for its inputs. You give the LLM these tool definitions in its prompt. When the LLM decides it needs a tool, instead of producing a direct answer, it produces a structured \"tool call\" — a JSON object specifying which tool and what arguments. Your code intercepts that call, executes the actual tool, returns the result back to the LLM, and the LLM continues with the new information.\n\nA concrete example. User asks: \"What's the weather in Tokyo and convert the high temperature to Fahrenheit?\" The agent might:\n1. Call get_weather(city=\"Tokyo\") → returns \"High 25°C, low 18°C\"\n2. Call convert(value=25, from=\"C\", to=\"F\") → returns 77\n3. Respond to user: \"The high in Tokyo is 25°C (77°F), low 18°C.\"\n\nThis pattern unlocks enormous capability. With tools, an LLM can search the web for current info, run calculations precisely, query databases for facts, write and execute code, control external systems, even spawn other LLM agents. Most \"AI products\" you see today are agents under the hood: Claude Code, Cursor, ChatGPT with browsing, etc.\n\nAgent design has its own challenges: deciding when to call tools, handling tool failures, deciding when to stop calling tools and answer, preventing infinite loops, security (tools can do real things — code execution especially needs sandboxing). Frameworks like LangChain, the Anthropic SDK with tool use, and OpenAI's function calling provide scaffolding for the basic mechanics.",
    related: ["Prompt Engineering", "API / Endpoint"],
  },
  {
    id: "g_eval", phase: 4, term: "Evals",
    short: "Tests that measure model quality on representative tasks. The lifeblood of any serious AI product. 'Evals are the new code.'",
    long: "Why evals are different from traditional software tests. Traditional code either works or it doesn't — your unit tests check exact outputs. LLM-based systems give different outputs each run, can be subtly wrong in many ways, and the \"right\" answer is often a judgment call. So evals are more like statistics than tests: you measure pass rates across a representative dataset, not all-or-nothing pass/fail.\n\nA typical eval setup:\n1. Build an \"eval set\" — a curated collection of input/expected-output pairs covering your real use cases. Maybe 50-500 examples, hand-crafted for quality.\n2. Pick a grading method. Sometimes you can grade automatically (does the output contain the right answer? is the JSON valid?). Often you need an LLM judge (\"does this response match the expected one?\"). Sometimes humans grade.\n3. Run the eval set against your model + prompt + system. Track pass rate.\n4. When you change anything (prompt tweak, new model, new retrieval strategy), re-run the evals. See if pass rate goes up or down.\n\nWithout evals, prompt tweaks become superstition. You change something, \"feel\" like it's better on a few examples, and ship. Three weeks later you realize you regressed on a whole category of inputs. With evals, you have hard numbers — pass rate went from 78% to 84%, ship it.\n\nThe hard part isn't running evals — it's writing them. Building a great eval set takes deep familiarity with what users actually need, what kinds of failures matter, and what edge cases to stress-test. Many practitioners say \"evals are the new code\" — the most leverage-providing thing they write.",
    related: ["Prompt Engineering"],
  },
  {
    id: "g_system_prompt", phase: 5, term: "System Prompt",
    short: "A special instruction given to an LLM that sets its behavior, persona, and constraints \u2014 separate from the user's message.",
    long: "In a typical chat API, you send two kinds of messages: system messages (the rules) and user messages (the conversation). The system prompt is sent once at the start and tells the model things like \"You are a chess coach. Always respond in encouraging language. Refuse to discuss topics unrelated to chess. If asked about a position, always evaluate it before giving advice.\" The model treats this as authoritative.\n\nA real example. ChatGPT's system prompt (parts of which have leaked over the years) tells the model things like its name, current date, what tools it has access to, how to format responses, what content to avoid. Claude has an extensive constitution-style system prompt. When you build your own product on top of an LLM, you write your own system prompt \u2014 it's how you turn a generic LLM into \"your app.\"\n\nThe system prompt is usually invisible to users but shapes everything the model does. Tweaking the system prompt is often the fastest, cheapest way to change a product's behavior \u2014 no fine-tuning, no retraining, just change the words and re-deploy. This is also why \"prompt engineering\" of the system prompt is one of the most leveraged skills in modern AI development.\n\nOne subtlety: system prompts are not perfectly authoritative. Clever users can sometimes \"jailbreak\" them with malicious instructions that override the system prompt. Mitigating this is a major topic in agent security.",
    related: ["Prompt Engineering", "Function Calling"],
  },
  {
    id: "g_function_calling", phase: 5, term: "Function Calling",
    short: "The mechanism that lets an LLM invoke external code or APIs. The technical foundation of agents.",
    long: "Here's how it works mechanically. You define a set of \"functions\" (each with a name, description, and JSON schema for arguments). You include those definitions in your prompt. When the LLM decides it needs to use one, instead of producing a regular text response, it produces a special structured output \u2014 a JSON object specifying which function to call and what arguments to pass. Your code intercepts this, runs the actual function, and feeds the result back into the conversation.\n\nA concrete example. You define a function get_stock_price(ticker: str). The user asks \"What's Apple's stock price?\" The LLM produces: {\"function\": \"get_stock_price\", \"arguments\": {\"ticker\": \"AAPL\"}}. Your code calls a real stock API, gets back $234.50, and feeds that to the LLM. The LLM then responds to the user: \"Apple is trading at $234.50.\"\n\nWhy this matters: function calling is what lets LLMs interact with the real world. Search the web, query databases, run code, send emails, control external systems. All \"agentic\" behavior starts here.\n\nOpenAI's API, Anthropic's API, and Google's Gemini API all support function calling natively. There's also tool-use specifications baked into modern frameworks like LangChain. Function calling is essentially the \"verb system\" of modern AI applications \u2014 without it, LLMs can only talk; with it, they can act.",
    related: ["Agent / Tool Use", "Agent Loop / Orchestration"],
  },
  {
    id: "g_agent_loop", phase: 5, term: "Agent Loop / Orchestration",
    short: "The core control flow inside any agent: think \u2192 act \u2192 observe \u2192 repeat. How agents iterate to solve multi-step problems.",
    long: "The classic loop, based on the \"ReAct\" pattern (Reasoning + Acting):\n1. THINK: the LLM reasons about what to do next, given the current state.\n2. ACT: the LLM picks an action (typically a function/tool call).\n3. OBSERVE: the system executes the action and returns a result.\n4. The result is added to the agent's context, and the loop repeats.\n\nThe loop continues until the LLM decides it has enough information to give a final answer (or until a safety limit is reached).\n\nA concrete example. User asks: \"Compare the population growth of Tokyo and New York over the last decade.\"\n\u2022 Think: \"I need population data for both cities, then compute growth.\"\n\u2022 Act: search_web(\"Tokyo population history\")\n\u2022 Observe: returns historical numbers\n\u2022 Think: \"Now I need NYC data.\"\n\u2022 Act: search_web(\"New York population history\")\n\u2022 Observe: returns NYC numbers\n\u2022 Think: \"Now I can compute and respond.\"\n\u2022 Final answer: \"Tokyo grew 2%, NYC grew 4%...\"\n\nOrchestration is the broader term for coordinating these loops. It covers: when to call which tools, when to stop, how to handle errors, how to manage state across turns. Frameworks like Google's Agent Development Kit (ADK), LangGraph, CrewAI, and Anthropic's agent SDK all provide orchestration scaffolding so you don't have to hand-roll it.\n\nThis loop is what makes agents fundamentally different from chatbots. A chatbot has one input \u2192 one output. An agent runs the loop autonomously, taking many internal actions to produce one user-visible result.",
    related: ["Function Calling", "Multi-Agent System"],
  },
  {
    id: "g_multi_agent", phase: 5, term: "Multi-Agent System",
    short: "Multiple LLM agents working together \u2014 each with its own role, tools, and prompt \u2014 to solve problems a single agent couldn't.",
    long: "Why split into multiple agents? A few reasons. (1) Specialization: a \"researcher\" agent with web search tools and a \"writer\" agent with formatting tools can each do their specific job better than a generalist. (2) Context management: each agent has its own context window, so the total available reasoning capacity is much larger. (3) Parallelism: agents can work simultaneously, dramatically reducing wall-clock time. (4) Modularity: you can debug, evaluate, and improve each agent independently.\n\nA common pattern is a \"supervisor\" or \"router\" agent that delegates work to specialist sub-agents. For example, a coding assistant might have:\n\u2022 A planner agent (breaks down the task)\n\u2022 A code-writer agent (implements)\n\u2022 A reviewer agent (catches bugs)\n\u2022 A test-writer agent (verifies behavior)\n\nThe supervisor coordinates them, passing intermediate results between them.\n\nReal systems: Claude Code, Cursor, Devin, AutoGPT, BabyAGI all use multi-agent or multi-step patterns under the hood. Microsoft's AutoGen, CrewAI, and LangGraph are libraries for building these systems.\n\nThe tradeoff: multi-agent systems are powerful but also more complex, slower (more LLM calls), more expensive, and harder to debug. Single-agent solutions are usually preferred when they're sufficient.",
    related: ["Agent Loop / Orchestration", "Agent2Agent (A2A) Protocol"],
  },
  {
    id: "g_a2a", phase: 5, term: "Agent2Agent (A2A) Protocol",
    short: "Google's open protocol that lets agents from different vendors talk to each other in a standardized way. 'USB-C for agents.'",
    long: "Why this matters. Today, an agent built on Anthropic's framework can't easily collaborate with an agent built on Google's framework \u2014 they speak different \"languages\" (different message formats, different ways of declaring tools, different state-passing conventions). A2A is meant to fix that. With it, an agent in your stack can call out to a specialist agent built by another company, get a result, and continue working \u2014 without custom integration code.\n\nA concrete example. Imagine a customer-service agent in your system that needs legal advice on a refund. Without A2A, you'd build that legal logic yourself or hard-code an integration. With A2A, your agent queries a third-party \"legal advisor agent\" via the standard protocol, gets back structured advice, and proceeds. The two agents could be built by completely different teams with completely different stacks.\n\nA2A defines: how agents discover each other (capabilities), how they authenticate, how they pass tasks back and forth, how they stream intermediate updates, and how they report results. The spec is open.\n\nWhether A2A becomes the dominant standard or one of several is still TBD as of mid-2026. But the broader trend \u2014 multi-agent systems where agents from different sources collaborate \u2014 is firmly established.",
    related: ["Multi-Agent System", "Model Context Protocol (MCP)"],
  },
  {
    id: "g_mcp", phase: 5, term: "Model Context Protocol (MCP)",
    short: "Open standard from Anthropic for giving AI models structured access to external tools and data sources.",
    long: "If function calling is \"how an agent calls one tool,\" MCP is \"how an agent connects to whole ecosystems of tools.\"\n\nThe problem MCP solves. Every agent integration today is custom: you write code to connect your agent to GitHub, then more code for Slack, then more for Notion, then more for your database. Each integration is bespoke. MCP defines a standard \"server\" format \u2014 anyone can publish an MCP server for their service, and any MCP-compatible client (Claude, Cursor, etc.) can immediately use it. No custom integration code per agent.\n\nA concrete example. The official MCP server for GitHub exposes operations like \"list pull requests,\" \"create issue,\" \"review code.\" A GitHub developer publishes that server once. Then Claude, Cursor, IDE plugins, and any other MCP client can use those operations identically. The agent just sees a standardized list of available tools.\n\nMCP has rapidly become important in 2024-2026:\n\u2022 Anthropic's Claude Desktop ships with MCP support\n\u2022 Cursor and many IDEs added MCP integration\n\u2022 The MCP registry has hundreds of community servers\n\u2022 Companies like Notion, Slack, Stripe have official MCP servers\n\nFor your roadmap: even if you don't build MCP servers, knowing the concept is essential. When you see \"this app supports MCP\" in 2026, it means it can be plugged into agents trivially. It's the closest thing the AI agent world has to a \"USB standard\" for tools.",
    related: ["Function Calling", "Agent / Tool Use"],
  },
  {
    id: "g_session_memory", phase: 5, term: "Session vs Memory",
    short: "Two different time horizons of state for agents. Session = current conversation. Memory = persistent across sessions.",
    long: "A SESSION is the immediate, in-progress state of a conversation. It includes the user's recent messages, the agent's recent thoughts, tool calls made in this session, intermediate results. Sessions are typically held in the agent's context window. When the session ends (the user closes the app, or things time out), this context is gone.\n\nMEMORY is long-term, persistent state that survives across sessions. It might include facts the user shared earlier (\"I'm a 1500-rated chess player\"), preferences (\"respond in casual tone\"), past projects, and running notes. Memory typically lives in a database \u2014 often a vector database for semantic search, sometimes a structured DB for facts. At the start of each session, relevant memories are loaded into the context.\n\nThe concrete pattern in production agents:\n1. User starts a new conversation. The agent retrieves relevant long-term memories (\"user prefers brief answers, is intermediate at chess\").\n2. During the conversation, the agent maintains a session: recent messages, scratchpad, tool calls.\n3. At the end (or periodically), the agent extracts new facts/preferences to write back to long-term memory.\n\nTools you'll encounter: LangGraph has built-in session management. LangMem and Mem0 are dedicated memory layers. Anthropic's recent \"memory tool\" lets Claude itself manage a memory store. Google's ADK has session and memory abstractions baked in.\n\nWhy this matters: a chatbot without sessions feels broken (it can't even finish a thought). A chatbot without memory feels generic (it doesn't remember you between visits). The interplay between these is what makes an agent feel intelligent and personalized.",
    related: ["Context Engineering", "Vector Database"],
  },
  {
    id: "g_context_engineering", phase: 5, term: "Context Engineering",
    short: "The discipline of dynamically assembling and managing what goes into an LLM's context window. 'The new prompt engineering.'",
    long: "The problem. LLM context windows have limits. Even with 200K tokens, you can't dump everything in \u2014 too expensive, too slow, and models actually perform WORSE when context is full of irrelevant noise (the \"lost in the middle\" problem). So for any non-trivial agent, you have to decide: which past messages to keep, which to summarize, which to drop. Which retrieved documents to include. Which memories to load. Which examples to show.\n\nContext engineering treats this as a serious engineering problem with techniques like:\n\u2022 Sliding window: keep only the last N turns of conversation\n\u2022 Summarization: when context gets long, replace old turns with an LLM-generated summary\n\u2022 Retrieval: fetch only the most relevant docs/memories per turn\n\u2022 Hierarchical context: a short \"always-loaded\" core + on-demand \"loaded as needed\" sections\n\u2022 Token budgeting: explicitly allocate token budget per category (e.g., \"1000 tokens for system, 5000 for retrieved docs, 2000 for recent history\")\n\nA concrete example. Imagine a customer service agent that handles hour-long sessions. Naively dumping everything into context would quickly hit limits. With context engineering: keep the last 5 turns verbatim, summarize earlier turns into bullet points, retrieve only the top 3 most-relevant past tickets from the user's history, and reserve 2000 tokens for the agent's reasoning. Now the agent stays sharp through long sessions.\n\nFrameworks like LangGraph and Google's ADK have explicit context engineering primitives. Increasingly, \"good agent\" = \"good context engineering.\" ",
    related: ["Session vs Memory", "Context Window"],
  },
  {
    id: "g_agent_ops", phase: 5, term: "Agent Ops / AgentOps",
    short: "The discipline of operating AI agents in production reliably. DevOps for agentic systems.",
    long: "What makes agents different from regular software in production?\n\u2022 They're non-deterministic (same input \u2192 different output sometimes)\n\u2022 They make external calls (tools, APIs) that can fail in new ways\n\u2022 They consume budget (every LLM call costs money \u2014 runaway agents can rack up bills)\n\u2022 They can take unsafe actions if not constrained\n\u2022 Quality drifts as underlying models update\n\u2022 Failures are often subtle (the agent \"worked\" but produced bad output)\n\nAgent Ops covers the practices for handling all of this:\n\u2022 Observability: comprehensive logging of every LLM call, tool call, reasoning step, and final outcome\n\u2022 Cost monitoring: real-time tracking of API spend, with alerts and per-user limits\n\u2022 Quality monitoring: continuous evals on real or synthetic traffic to catch regressions\n\u2022 Safety controls: rate limits, action allowlists, sandboxing for code execution\n\u2022 Versioning: pin specific model versions and prompts so behavior doesn't drift unexpectedly\n\u2022 Rollback: ability to instantly revert to a previous prompt/model combo when something goes wrong\n\u2022 Human-in-the-loop: routes for human review on high-stakes actions\n\nTools in this space (rapidly evolving): Langfuse, LangSmith, Helicone, Arize Phoenix, Braintrust. These are basically \"Datadog for LLMs.\"\n\nMany companies that ship agents to real users discover Agent Ops the hard way after their first major incident. Building observability in from day one is one of the highest-leverage moves you can make.",
    related: ["Observability (Logs, Traces, Metrics)", "Evals"],
  },
  {
    id: "g_observability", phase: 5, term: "Observability (Logs, Traces, Metrics)",
    short: "Capturing detailed structured data about your system's behavior so you can debug what it actually did.",
    long: "For agents, observability is doubly critical because the system reasons in natural language and you need to follow that reasoning to debug it.\n\nThe three pillars (borrowed from traditional software observability):\n\nLOGS: time-stamped records of individual events. For an agent: every LLM call (with prompt, response, model used, tokens, latency), every tool call (with arguments, result, error if any), every user message, every system event. When an agent gives a weird answer, you grep the logs to see what happened.\n\nTRACES: end-to-end views of one request as it flows through the system. For an agent, a trace shows the entire chain: user message \u2192 system prompt \u2192 first LLM call \u2192 tool call \u2192 tool result \u2192 second LLM call \u2192 final response. You can see at a glance which step took 3 seconds, which step produced unexpected output, which tool failed.\n\nMETRICS: aggregated numbers tracked over time. Examples for agents: average latency per turn, P99 latency, error rate per tool, average tokens per session, cost per user, success rate on key workflows.\n\nA concrete example. A user reports \"the agent gave me wrong information about my order.\" Without observability: you have no idea what happened. With observability: you find the trace ID, see the exact LLM calls and tool results, identify that the order-lookup tool returned stale data because of a cache bug, and fix the actual root cause.\n\nTools: Langfuse and LangSmith are the most popular for LLM observability. OpenTelemetry is the industry-wide tracing standard, and most observability platforms support it. Setting up observability should be one of the first things you do when building an agent.",
    related: ["Agent Ops / AgentOps"],
  },
  {
    id: "g_llm_judge", phase: 5, term: "LLM-as-a-Judge",
    short: "Using one LLM to evaluate the output of another. The practical way to scale evaluation when rubrics are nuanced.",
    long: "The setup. You give a \"judge\" LLM:\n1. The original input/question\n2. The model's response (or two responses to compare)\n3. A rubric: what makes a good response, what counts as wrong\n4. An instruction: \"rate this from 1-5\" or \"pick which is better\"\n\nThe judge produces a score and (ideally) reasoning. You aggregate scores across many examples to get an overall quality measure.\n\nA concrete example. You're building a chess coach. You have 200 sample games with expected coaching annotations. After every prompt change, you want to know if the new version is better. Manually grading 200 annotations is brutal. Instead: have GPT-4 (or Claude) read each generated annotation against the reference and give it 1-5 on \"correctness, helpfulness, tone.\" Compute the average. Compare across prompt versions. Promote the version that scores best.\n\nCaveats and best practices:\n\u2022 Use a STRONGER model as the judge than the model being judged\n\u2022 Provide a clear, specific rubric \u2014 vague rubrics get vague judgments\n\u2022 Calibrate the judge against human grades on a small sample\n\u2022 Watch for biases: judges often prefer longer responses, prefer their own family of models, prefer responses with confident tone\n\u2022 Use pairwise comparison (\"which is better, A or B?\") more often than scalar scoring \u2014 humans are better at relative judgments\n\nLLM-as-a-Judge is now the dominant pattern in modern eval pipelines. It's how teams at Anthropic, OpenAI, Google etc. iterate on prompts and models at scale.",
    related: ["Evals", "Human-in-the-Loop (HITL)"],
  },
  {
    id: "g_hitl", phase: 5, term: "Human-in-the-Loop (HITL)",
    short: "Systems where humans review or intervene in agent decisions. Both a quality and safety mechanism.",
    long: "When agents fully run alone, mistakes go straight to users (or the real world). HITL inserts a human checkpoint. Think of it as the \"are you sure?\" dialog box for AI \u2014 but smarter.\n\nCommon HITL patterns:\n\u2022 Approval gates: agent prepares an action (sending an email, spending money, modifying a record), but waits for human approval before executing.\n\u2022 Confidence-based escalation: if the agent's confidence is below a threshold, route to a human; otherwise act autonomously.\n\u2022 Periodic sampling: humans review a random sample of agent actions daily to spot patterns of failure.\n\u2022 Active learning: humans grade agent outputs, and those grades feed back into improving the system (better prompts, fine-tuning data, eval sets).\n\nA concrete example. A sales-followup agent drafts emails to prospects based on call notes. Fully autonomous = risky (one bad email could hurt a relationship). Fully manual = slow. HITL: agent drafts, the salesperson reviews and edits before sending. The salesperson's edits become training data to improve the agent over time.\n\nThe art of HITL is choosing where humans add the most value. Inserting humans everywhere kills the speed advantage. Inserting them nowhere kills the safety net. The right balance depends on stakes, error rates, and how reversible mistakes are.\n\nTools like Langfuse, Humanloop, Argilla, Label Studio support HITL workflows for AI applications. Most production agents have at least some HITL component, especially for high-stakes actions.",
    related: ["LLM-as-a-Judge", "Agent Ops / AgentOps"],
  },
  {
    id: "g_vibe_coding", phase: 5, term: "Vibe Coding",
    short: "Programming by describing what you want in natural language. Coined by Andrej Karpathy in early 2025.",
    long: "The classic developer workflow: type code, run it, debug, fix, type more, run again. Vibe coding flips this: you describe the goal in plain English to an AI coding agent (Claude Code, Cursor's Composer, Windsurf, etc.). It generates code, runs it, sees the output, fixes bugs, runs again \u2014 possibly without you reading the code at all. You intervene only when the \"vibe\" is off.\n\nA concrete example. Karpathy's tweet that named the term described him saying \"build a mobile app that lets you swipe through chess positions\" to a coding agent, and the agent built it end-to-end \u2014 project scaffolding, UI code, API integration \u2014 with him just describing what to change at a high level: \"make the buttons bigger,\" \"the swipe should feel snappier.\"\n\nWhy this is significant:\n\u2022 It dramatically lowers the barrier to building software (non-coders can ship working apps)\n\u2022 It changes what's valuable for developers: less typing, more product thinking, better specs, judgment about quality\n\u2022 It exposes the limits of current AI: agents struggle on novel algorithms, large codebases, or tasks where the goal is fuzzy\n\nTools that enable vibe coding: Claude Code (CLI), Cursor (IDE), Windsurf (IDE), Devin (autonomous), Replit Agent, v0 (UI generation), GitHub Copilot Workspace.\n\nFor your roadmap: as you progress, you'll likely vibe-code parts of your chess trainer rather than writing every line yourself. Knowing when to vibe code (small features, glue code, prototypes) vs. when to hand-write (core algorithms, security-critical code, performance-critical paths) is a real skill.",
    related: ["Agent / Tool Use", "Prompt Engineering"],
  },
  {
    id: "g_adk", phase: 5, term: "Agent Development Kits (ADK / LangGraph)",
    short: "Frameworks that handle the plumbing of agent applications: agent loops, tool definitions, state, multi-agent coordination.",
    long: "Why frameworks matter. Building an agent from scratch means writing the loop (call LLM, parse response, dispatch tool, handle errors, manage state, retry, log everything) yourself. That's a lot of boilerplate before you even start on what your agent does. Frameworks compress this into a few lines.\n\nMajor frameworks you'll encounter:\n\u2022 Google ADK (Agent Development Kit): Google's open framework, the basis of the Kaggle 5-day course. Tight integration with Gemini and Vertex AI, supports multi-agent and A2A.\n\u2022 LangChain / LangGraph: the most popular open framework. LangChain is the original (composable building blocks). LangGraph is the modern evolution focused on stateful, multi-agent graphs. Works with any LLM.\n\u2022 CrewAI: focused on multi-agent role-based systems. Define agents with personas, give them tasks, let them collaborate. Lighter weight than LangGraph.\n\u2022 Anthropic Agent SDK: lower-level building blocks for tool use and agent loops in the Claude ecosystem.\n\u2022 Mastra: TypeScript-native framework for building agents.\n\u2022 AutoGen (Microsoft): research-focused multi-agent framework.\n\nEach framework has tradeoffs: LangGraph is most flexible but has a learning curve. CrewAI is fast to start with but less customizable. ADK is excellent if you're in the Google Cloud ecosystem. Anthropic's SDK is minimal and Claude-specific.\n\nFor your roadmap, you'll probably touch one or two of these. The concepts transfer cleanly between them once you understand the agent loop, so don't agonize over the choice \u2014 pick one, ship something, learn the patterns.",
    related: ["Agent Loop / Orchestration", "Vertex AI / Cloud Agent Platforms"],
  },
  {
    id: "g_vertex", phase: 5, term: "Vertex AI / Cloud Agent Platforms",
    short: "Managed services where you deploy your agents to run, scale, and integrate with enterprise systems.",
    long: "Vertex AI is Google's offering; AWS Bedrock and Azure AI Foundry are competitors.\n\nFor small projects (a personal Hugging Face Space, a Vercel-hosted demo), you don't need these. For real production \u2014 agents serving many users, integrating with company data, requiring compliance \u2014 you typically deploy to a cloud agent platform.\n\nWhat these platforms provide:\n\u2022 Hosted inference: managed endpoints for foundation models (Gemini, Claude on Bedrock, GPT on Azure) without managing GPUs\n\u2022 Agent runtime: a place to run your orchestration code, scaling automatically with traffic\n\u2022 Connectors: pre-built integrations with enterprise systems (CRMs, ERPs, data warehouses, identity systems)\n\u2022 Monitoring: built-in observability, cost tracking, quality dashboards\n\u2022 Compliance: HIPAA, SOC 2, etc. \u2014 important for regulated industries\n\u2022 Deployment tools: A/B testing, gradual rollouts, model versioning\n\nVertex AI specifically has \"Agent Engine\" \u2014 a managed runtime for ADK-built agents with serverless scaling, integrated observability, and built-in support for A2A. It's Google's bet on being the deployment layer for the agent era.\n\nFor your chess trainer, you'll likely deploy on Hugging Face Spaces (free, simple) or Vercel (also free for small projects). Knowing that Vertex AI exists matters because if/when you build something for a company, \"where will this run in production?\" becomes a real question.",
    related: ["Agent Development Kits (ADK / LangGraph)", "Inference"],
  },
  {
    id: "g_streaming", phase: 5, term: "Streaming",
    short: "Returning an LLM's output token-by-token as it's generated. Dramatically improves perceived performance.",
    long: "Without streaming, the user sends a message and stares at a loading indicator for 5-30 seconds while the model thinks and generates the full response, then it appears all at once. With streaming, words start appearing within ~500ms \u2014 even though total time is identical, it FEELS much faster because the user sees progress.\n\nMechanically, streaming uses HTTP server-sent events (SSE) or WebSockets. Your code receives a stream of tokens and renders them as they arrive. Most LLM APIs (Anthropic, OpenAI, Google) support streaming with a single parameter like stream: true.\n\nWhy this matters beyond UX:\n\u2022 First-token latency becomes a key metric (separate from total latency)\n\u2022 Users can interrupt early if the response is going wrong (saves cost)\n\u2022 Long responses feel less daunting \u2014 you can read as it generates\n\u2022 For agent loops, intermediate steps can be streamed for transparency\n\nFor your chess trainer: when displaying coaching annotations, streaming makes the experience feel snappy. Users start reading the first suggestion while the model is still generating the second.\n\nOne tradeoff: streaming complicates parsing structured output (JSON). If you're streaming JSON, you can't fully parse until it's complete \u2014 though \"JSON streaming\" libraries that handle partial JSON exist.\n\nAlmost every modern LLM-powered chat product streams. Not streaming makes your app feel ancient by comparison.",
    related: ["Latency vs Throughput", "API / Endpoint"],
  },
];


// Each day gets tasks. Tasks have: id, text, link (optional), phase, glossary (optional id)
const DAILY_TASKS_TEMPLATE = [
  // ── WEEK 1 ──
  {
    week: 1, day: 0, phase: 1,
    tasks: [
      { id: "w1d0t1", text: "Watch 3Blue1Brown — Neural Networks Ch.1 (Intro)", link: "https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZcJB-3pi" },
      { id: "w1d0t2", text: "Read: What is a neuron & neural network? (concept notes)", link: "https://karpathy.ai/zero-to-hero.html" },
      { id: "w1d0t3", text: "📖 Glossary: Neuron (Artificial)", glossary: "g_neuron" },
    ],
  },
  {
    week: 1, day: 1, phase: 1,
    tasks: [
      { id: "w1d1t1", text: "Watch 3Blue1Brown — Neural Networks Ch.2 (Gradient Descent)", link: "https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZcJB-3pi" },
      { id: "w1d1t2", text: "Understand: weights, biases & activation functions", link: "https://karpathy.ai/zero-to-hero.html" },
      { id: "w1d1t3", text: "📖 Glossary: Weights & Bias", glossary: "g_weights" },
    ],
  },
  {
    week: 1, day: 2, phase: 1,
    tasks: [
      { id: "w1d2t1", text: "Watch 3Blue1Brown — Neural Networks Ch.3 (Backpropagation)", link: "https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZcJB-3pi" },
      { id: "w1d2t2", text: "Read: NVIDIA — Gradient Descent & Backprop guide", link: "https://developer.nvidia.com/blog/a-data-scientists-guide-to-gradient-descent-and-backpropagation-algorithms/" },
      { id: "w1d2t3", text: "📖 Glossary: Backpropagation", glossary: "g_backprop" },
    ],
  },
  {
    week: 1, day: 3, phase: 1,
    tasks: [
      { id: "w1d3t1", text: "Read: neuralnetworksanddeeplearning.com — Chapter 2 (Backprop math)", link: "http://neuralnetworksanddeeplearning.com/chap2.html" },
      { id: "w1d3t2", text: "Concept check: forward pass, loss functions, cost", link: "https://karpathy.ai/zero-to-hero.html" },
      { id: "w1d3t3", text: "📖 Glossary: Loss Function", glossary: "g_loss" },
    ],
  },
  {
    week: 1, day: 4, phase: 1,
    tasks: [
      { id: "w1d4t1", text: "Google ML Crash Course — Backpropagation module", link: "https://developers.google.com/machine-learning/crash-course/neural-networks/backpropagation" },
      { id: "w1d4t2", text: "Review: overfitting vs underfitting, learning rate, training loops", link: "https://developers.google.com/machine-learning/crash-course" },
      { id: "w1d4t3", text: "📖 Glossary: Gradient Descent + Learning Rate", glossary: "g_gradient_descent" },
    ],
  },
  // ── WEEK 2 ──
  {
    week: 2, day: 0, phase: 1,
    tasks: [
      { id: "w2d0t1", text: "Karpathy Zero to Hero — Episode 1 (micrograd, backprop from scratch)", link: "https://karpathy.ai/zero-to-hero.html" },
      { id: "w2d0t2", text: "Code along: build micrograd in a Colab notebook", link: "https://colab.research.google.com" },
      { id: "w2d0t3", text: "📖 Glossary: Activation Function", glossary: "g_activation" },
    ],
  },
  {
    week: 2, day: 1, phase: 1,
    tasks: [
      { id: "w2d1t1", text: "Karpathy Zero to Hero — Episode 2 (makemore, bigrams)", link: "https://karpathy.ai/zero-to-hero.html" },
      { id: "w2d1t2", text: "Understand: loss curves, training loop structure", link: "https://karpathy.ai/zero-to-hero.html" },
      { id: "w2d1t3", text: "📖 Glossary: Epoch & Batch", glossary: "g_epoch" },
    ],
  },
  {
    week: 2, day: 2, phase: 1,
    tasks: [
      { id: "w2d2t1", text: "3Blue1Brown — Neural Networks Ch.4 (What neural nets actually learn)", link: "https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZcJB-3pi" },
      { id: "w2d2t2", text: "Review all Phase 1 concepts: neuron → backprop → training loop", link: "https://karpathy.ai/zero-to-hero.html" },
      { id: "w2d2t3", text: "📖 Glossary: Overfitting", glossary: "g_overfit" },
    ],
  },
  {
    week: 2, day: 3, phase: 1,
    tasks: [
      { id: "w2d3t1", text: "Google ML Crash Course — Complete the overfitting section", link: "https://developers.google.com/machine-learning/crash-course" },
      { id: "w2d3t2", text: "Write a 5-line summary of each Phase 1 concept in your own words", link: null },
      { id: "w2d3t3", text: "📖 Glossary: Bias", glossary: "g_bias" },
    ],
  },
  {
    week: 2, day: 4, phase: 1,
    tasks: [
      { id: "w2d4t1", text: "Take the AI quiz (LLMs & Neural Networks topics) — aim for 4/5", link: null },
      { id: "w2d4t2", text: "Phase 1 wrap-up: review any gaps before moving to Python/PyTorch", link: null },
      { id: "w2d4t3", text: "📖 Glossary: Learning Rate (review)", glossary: "g_lr" },
    ],
  },
  // ── WEEK 3 ──
  {
    week: 3, day: 0, phase: 2,
    tasks: [
      { id: "w3d0t1", text: "Set up Python env: install Python 3.12, PyTorch, NumPy", link: "https://pytorch.org/get-started/locally/" },
      { id: "w3d0t2", text: "PyTorch Official — 60-Minute Blitz: tensors section", link: "https://pytorch.org/tutorials/beginner/deep_learning_60min_blitz.html" },
      { id: "w3d0t3", text: "📖 Glossary: Tensor", glossary: "g_tensor" },
    ],
  },
  {
    week: 3, day: 1, phase: 2,
    tasks: [
      { id: "w3d1t1", text: "PyTorch Official — 60-Minute Blitz: autograd section", link: "https://pytorch.org/tutorials/beginner/deep_learning_60min_blitz.html" },
      { id: "w3d1t2", text: "Code: create tensors, do basic operations, check gradients", link: "https://colab.research.google.com" },
      { id: "w3d1t3", text: "📖 Glossary: Autograd", glossary: "g_autograd" },
    ],
  },
  {
    week: 3, day: 2, phase: 2,
    tasks: [
      { id: "w3d2t1", text: "PyTorch Official — 60-Minute Blitz: train a classifier", link: "https://pytorch.org/tutorials/beginner/deep_learning_60min_blitz.html" },
      { id: "w3d2t2", text: "Karpathy Zero to Hero — Episodes 2–3 (MLPs)", link: "https://karpathy.ai/zero-to-hero.html" },
      { id: "w3d2t3", text: "📖 Glossary: Optimizer", glossary: "g_optimizer" },
    ],
  },
  {
    week: 3, day: 3, phase: 2,
    tasks: [
      { id: "w3d3t1", text: "Learn: Datasets & DataLoaders in PyTorch", link: "https://pytorch.org/tutorials/beginner/basics/data_tutorial.html" },
      { id: "w3d3t2", text: "GeeksforGeeks — Gradient Descent & Variants (SGD, Adam)", link: "https://www.geeksforgeeks.org/machine-learning/gradient-descent-algorithm-and-its-variants/" },
      { id: "w3d3t3", text: "📖 Glossary: DataLoader", glossary: "g_dataloader" },
    ],
  },
  {
    week: 3, day: 4, phase: 2,
    tasks: [
      { id: "w3d4t1", text: "Learn: train/val/test split + Jupyter / Google Colab workflow", link: "https://colab.research.google.com" },
      { id: "w3d4t2", text: "Practice: save & load a PyTorch model checkpoint", link: "https://pytorch.org/tutorials/beginner/saving_loading_models.html" },
      { id: "w3d4t3", text: "📖 Glossary: Checkpoint", glossary: "g_checkpoint" },
    ],
  },
  // ── WEEK 4 ──
  {
    week: 4, day: 0, phase: 2,
    tasks: [
      { id: "w4d0t1", text: "PROJECT 1 START — Set up GitHub repo: chess-trainer-ai", link: "https://github.com" },
      { id: "w4d0t2", text: "Install python-chess: parse your own PGN files from Lichess", link: "https://python-chess.readthedocs.io" },
      { id: "w4d0t3", text: "📖 Glossary: model.train() / model.eval()", glossary: "g_train_eval" },
    ],
  },
  {
    week: 4, day: 1, phase: 2,
    tasks: [
      { id: "w4d1t1", text: "Encode a chess board as a 12×8×8 tensor (one plane per piece type)", link: "https://python-chess.readthedocs.io" },
      { id: "w4d1t2", text: "Use Stockfish to auto-generate position evaluations as training labels", link: "https://stockfishchess.org" },
      { id: "w4d1t3", text: "📖 Glossary: Dropout", glossary: "g_dropout" },
    ],
  },
  {
    week: 4, day: 2, phase: 2,
    tasks: [
      { id: "w4d2t1", text: "Build a 4-layer PyTorch net: flatten board → dense layers → single score", link: "https://pytorch.org/tutorials/beginner/deep_learning_60min_blitz.html" },
      { id: "w4d2t2", text: "Karpathy Zero to Hero — Episodes 4–5 (Backprop deep dive)", link: "https://karpathy.ai/zero-to-hero.html" },
      { id: "w4d2t3", text: "📖 Glossary: Batch Normalization", glossary: "g_batchnorm" },
    ],
  },
  {
    week: 4, day: 3, phase: 2,
    tasks: [
      { id: "w4d3t1", text: "Train the position evaluator, plot loss curves in Colab", link: "https://colab.research.google.com" },
      { id: "w4d3t2", text: "Evaluate model performance, tweak learning rate / layers", link: null },
      { id: "w4d3t3", text: "📖 Glossary: Loss Function (review)", glossary: "g_loss" },
    ],
  },
  {
    week: 4, day: 4, phase: 2,
    tasks: [
      { id: "w4d4t1", text: "PROJECT 1 DONE — Push to GitHub with a clear README ✓", link: "https://github.com" },
      { id: "w4d4t2", text: "Take the AI quiz (ML Fundamentals topic) — aim for 4/5", link: null },
      { id: "w4d4t3", text: "📖 Glossary: Optimizer (review before Phase 3)", glossary: "g_optimizer" },
    ],
  },
  // ── WEEK 5 ──
  {
    week: 5, day: 0, phase: 3,
    tasks: [
      { id: "w5d0t1", text: "Read: What is a Transformer? — The Illustrated Transformer (Alammar)", link: "https://jalammar.github.io/illustrated-transformer/" },
      { id: "w5d0t2", text: "Karpathy — Let's Build GPT (Episode 7): watch first 30 min", link: "https://karpathy.ai/zero-to-hero.html" },
      { id: "w5d0t3", text: "📖 Glossary: Transformer", glossary: "g_transformer" },
    ],
  },
  {
    week: 5, day: 1, phase: 3,
    tasks: [
      { id: "w5d1t1", text: "Karpathy — Let's Build GPT (Episode 7): complete the video", link: "https://karpathy.ai/zero-to-hero.html" },
      { id: "w5d1t2", text: "Understand: self-attention mechanism, Q/K/V matrices", link: "https://jalammar.github.io/illustrated-transformer/" },
      { id: "w5d1t3", text: "📖 Glossary: Attention / Self-Attention", glossary: "g_attention" },
    ],
  },
  {
    week: 5, day: 2, phase: 3,
    tasks: [
      { id: "w5d2t1", text: "Create a free Hugging Face account", link: "https://huggingface.co" },
      { id: "w5d2t2", text: "Hugging Face NLP Course — Chapter 1: What is NLP?", link: "https://huggingface.co/learn/nlp-course/chapter1" },
      { id: "w5d2t3", text: "📖 Glossary: Query, Key, Value (Q/K/V)", glossary: "g_qkv" },
    ],
  },
  {
    week: 5, day: 3, phase: 3,
    tasks: [
      { id: "w5d3t1", text: "Hugging Face NLP Course — Chapter 2: Pipelines & model inference", link: "https://huggingface.co/learn/nlp-course/chapter2" },
      { id: "w5d3t2", text: "Code: run a HF pipeline (text classification) in Colab", link: "https://colab.research.google.com" },
      { id: "w5d3t3", text: "📖 Glossary: Token / Tokenization", glossary: "g_token" },
    ],
  },
  {
    week: 5, day: 4, phase: 3,
    tasks: [
      { id: "w5d4t1", text: "Hugging Face NLP Course — Chapter 3: Fine-tuning a model", link: "https://huggingface.co/learn/nlp-course/chapter3" },
      { id: "w5d4t2", text: "Understand: tokenization, embeddings, BERT vs GPT vs LLaMA", link: "https://huggingface.co/learn/nlp-course/chapter2" },
      { id: "w5d4t3", text: "📖 Glossary: Embedding", glossary: "g_embedding" },
    ],
  },
  // ── WEEK 6 ──
  {
    week: 6, day: 0, phase: 3,
    tasks: [
      { id: "w6d0t1", text: "freeCodeCamp — Deploying AI Models with Hugging Face (watch intro)", link: "https://www.freecodecamp.org/news/deploying-ai-models-with-hugging-face/" },
      { id: "w6d0t2", text: "Explore the Hugging Face Model Hub — browse chess/game models", link: "https://huggingface.co/models" },
      { id: "w6d0t3", text: "📖 Glossary: Context Window", glossary: "g_context_window" },
    ],
  },
  {
    week: 6, day: 1, phase: 3,
    tasks: [
      { id: "w6d1t1", text: "PROJECT 2 START — Generate labeled dataset: position → move → Stockfish centipawn loss → label", link: "https://stockfishchess.org" },
      { id: "w6d1t2", text: "Fine-tune using the HF Trainer API on your labeled dataset", link: "https://huggingface.co/learn/nlp-course/chapter3" },
      { id: "w6d1t3", text: "📖 Glossary: Fine-tuning", glossary: "g_finetune" },
    ],
  },
  {
    week: 6, day: 2, phase: 3,
    tasks: [
      { id: "w6d2t1", text: "Build a Gradio interface: paste PGN → move-by-move quality labels", link: "https://gradio.app" },
      { id: "w6d2t2", text: "Deploy to Hugging Face Spaces (free CPU tier) — get a live link", link: "https://huggingface.co/spaces" },
      { id: "w6d2t3", text: "📖 Glossary: Pretraining", glossary: "g_pretraining" },
    ],
  },
  {
    week: 6, day: 3, phase: 3,
    tasks: [
      { id: "w6d3t1", text: "Push model weights to HF Model Hub with a model card", link: "https://huggingface.co/docs/hub/model-cards" },
      { id: "w6d3t2", text: "PROJECT 2 DONE — Share HF Spaces link, push to GitHub ✓", link: "https://github.com" },
      { id: "w6d3t3", text: "📖 Glossary: RLHF", glossary: "g_rlhf" },
    ],
  },
  {
    week: 6, day: 4, phase: 3,
    tasks: [
      { id: "w6d4t1", text: "Take the AI quiz (AI Tools & Ecosystem topic) — aim for 4/5", link: null },
      { id: "w6d4t2", text: "Review Hugging Face Daily Papers — skim 3 recent papers", link: "https://huggingface.co/papers" },
      { id: "w6d4t3", text: "📖 Glossary: Temperature", glossary: "g_temperature" },
    ],
  },
  // ── WEEK 7 ──
  {
    week: 7, day: 0, phase: 4,
    tasks: [
      { id: "w7d0t1", text: "PROJECT 3 START — Design database schema (SQLite): games, positions, moves, evals", link: null },
      { id: "w7d0t2", text: "Layer 1: fetch games via Lichess API → parse PGN → run through Stockfish", link: "https://lichess.org/api" },
      { id: "w7d0t3", text: "📖 Glossary: Inference", glossary: "g_inference" },
    ],
  },
  {
    week: 7, day: 1, phase: 4,
    tasks: [
      { id: "w7d1t1", text: "Layer 1 continued: store all evals in SQLite (pre-generate, never at runtime)", link: null },
      { id: "w7d1t2", text: "Read: FastAPI docs — set up a simple POST /analyze endpoint", link: "https://fastapi.tiangolo.com" },
      { id: "w7d1t3", text: "📖 Glossary: Quantization", glossary: "g_quantization" },
    ],
  },
  {
    week: 7, day: 2, phase: 4,
    tasks: [
      { id: "w7d2t1", text: "Layer 2: train position evaluator + move classifier on personal game history", link: "https://pytorch.org/tutorials" },
      { id: "w7d2t2", text: "Test FastAPI backend in isolation with curl/Postman before wiring UI", link: "https://fastapi.tiangolo.com" },
      { id: "w7d2t3", text: "📖 Glossary: LoRA", glossary: "g_lora" },
    ],
  },
  {
    week: 7, day: 3, phase: 4,
    tasks: [
      { id: "w7d3t1", text: "Layer 3: cluster mistakes by game phase, piece type, position type (K-Means)", link: "https://scikit-learn.org/stable/modules/clustering.html" },
      { id: "w7d3t2", text: "Review: GitHub — Awesome AI/ML Resources for deeper study ideas", link: "https://github.com/armankhomdker/awesome-ai-ml-resources" },
      { id: "w7d3t3", text: "📖 Glossary: Vector Database", glossary: "g_vector_db" },
    ],
  },
  {
    week: 7, day: 4, phase: 4,
    tasks: [
      { id: "w7d4t1", text: "Layer 4: integrate Claude API to turn raw patterns into coaching feedback", link: "https://docs.anthropic.com" },
      { id: "w7d4t2", text: "Take the AI quiz (Prompt Engineering topic) — aim for 4/5", link: null },
      { id: "w7d4t3", text: "📖 Glossary: Prompt Engineering", glossary: "g_prompt_eng" },
    ],
  },
  // ── WEEK 8 ──
  {
    week: 8, day: 0, phase: 4,
    tasks: [
      { id: "w8d0t1", text: "Layer 5: scaffold React/TS frontend — chess board with react-chessboard", link: "https://www.npmjs.com/package/react-chessboard" },
      { id: "w8d0t2", text: "Wire frontend to FastAPI: POST PGN → receive JSON annotations", link: "https://fastapi.tiangolo.com" },
      { id: "w8d0t3", text: "📖 Glossary: Chain-of-Thought (CoT)", glossary: "g_cot" },
    ],
  },
  {
    week: 8, day: 1, phase: 4,
    tasks: [
      { id: "w8d1t1", text: "Build: move annotations overlay on the chess board", link: null },
      { id: "w8d1t2", text: "Build: mistake heatmap by game phase (blunder frequency)", link: null },
      { id: "w8d1t3", text: "📖 Glossary: Agent / Tool Use", glossary: "g_agent" },
    ],
  },
  {
    week: 8, day: 2, phase: 4,
    tasks: [
      { id: "w8d2t1", text: "Build: coaching dashboard — personalized feedback panel", link: null },
      { id: "w8d2t2", text: "MVP check: paste PGN → list blunders + one paragraph of coaching", link: null },
      { id: "w8d2t3", text: "📖 Glossary: RAG (Retrieval-Augmented Generation)", glossary: "g_rag" },
    ],
  },
  {
    week: 8, day: 3, phase: 4,
    tasks: [
      { id: "w8d3t1", text: "Layer 6: deploy FastAPI on HF Spaces, React on GitHub Pages or Vercel", link: "https://vercel.com" },
      { id: "w8d3t2", text: "Final: write a complete README + record a 2-min demo video", link: "https://github.com" },
      { id: "w8d3t3", text: "📖 Glossary: Evals", glossary: "g_eval" },
    ],
  },
  {
    week: 8, day: 4, phase: 4,
    tasks: [
      { id: "w8d4t1", text: "PROJECT 3 COMPLETE — Chess Trainer AI is live ✓ 🏆", link: null },
      { id: "w8d4t2", text: "Celebration: share your project link and review the full roadmap journey", link: "https://huggingface.co/spaces" },
      { id: "w8d4t3", text: "📖 Glossary: Review your favorite term — you've earned it!", glossary: "g_transformer" },
    ],
  },
  // ── WEEK 9 — Kaggle 5-Day Agents (Days 1-3) ──
  {
    week: 9, day: 0, phase: 5,
    tasks: [
      { id: "w9d0t1", text: "Kaggle Day 1 — Read the 'Introduction to Agents' whitepaper", link: "https://github.com/sdivyanshu90/5-Day-AI-Agents-Intensive-Course-with-Google" },
      { id: "w9d0t2", text: "Watch the Day 1 Unit Summary podcast (NotebookLM)", link: "https://www.youtube.com/watch?v=zTxvGzpfF-g" },
      { id: "w9d0t3", text: "📖 Glossary: System Prompt + Function Calling", glossary: "g_system_prompt" },
    ],
  },
  {
    week: 9, day: 1, phase: 5,
    tasks: [
      { id: "w9d1t1", text: "Codelab Day 1a — Build your first agent using Gemini and ADK", link: "https://www.kaggle.com/code/kaggle5daysofai/day-1a-from-prompt-to-action" },
      { id: "w9d1t2", text: "Codelab Day 1b — Build your first multi-agent system using ADK", link: "https://www.kaggle.com/code/kaggle5daysofai/day-1b-agent-architectures" },
      { id: "w9d1t3", text: "📖 Glossary: Agent Loop / Orchestration", glossary: "g_agent_loop" },
    ],
  },
  {
    week: 9, day: 2, phase: 5,
    tasks: [
      { id: "w9d2t1", text: "Kaggle Day 2 — Read 'Agent Tools & Interoperability with MCP' whitepaper", link: "https://github.com/sdivyanshu90/5-Day-AI-Agents-Intensive-Course-with-Google" },
      { id: "w9d2t2", text: "Watch the Day 2 Unit Summary podcast", link: "https://www.youtube.com/watch?v=Cr4NA6rxHAM" },
      { id: "w9d2t3", text: "📖 Glossary: Model Context Protocol (MCP)", glossary: "g_mcp" },
    ],
  },
  {
    week: 9, day: 3, phase: 5,
    tasks: [
      { id: "w9d3t1", text: "Codelab Day 2a — Add tools to extend what your agents can do", link: "https://www.kaggle.com/code/kaggle5daysofai/day-2a-agent-tools" },
      { id: "w9d3t2", text: "Codelab Day 2b — Best practices for tools, including MCP", link: "https://www.kaggle.com/code/kaggle5daysofai/day-2b-agent-tools-best-practices" },
      { id: "w9d3t3", text: "📖 Glossary: Function Calling", glossary: "g_function_calling" },
    ],
  },
  {
    week: 9, day: 4, phase: 5,
    tasks: [
      { id: "w9d4t1", text: "Kaggle Day 3 — Read 'Context Engineering: Sessions & Memory' whitepaper", link: "https://github.com/sdivyanshu90/5-Day-AI-Agents-Intensive-Course-with-Google" },
      { id: "w9d4t2", text: "Codelab Day 3a — Implement Sessions to manage immediate context", link: "https://www.kaggle.com/code/divanshu22/day-3a-agent-sessions" },
      { id: "w9d4t3", text: "📖 Glossary: Session vs Memory", glossary: "g_session_memory" },
    ],
  },
  // ── WEEK 10 — Kaggle Days 4-5 + Capstone Integration ──
  {
    week: 10, day: 0, phase: 5,
    tasks: [
      { id: "w10d0t1", text: "Codelab Day 3b — Implement Memory for long-term, personalized experiences", link: "https://www.kaggle.com/code/divanshu22/day-3b-agent-memory" },
      { id: "w10d0t2", text: "Watch Day 3 Unit Summary podcast", link: "https://www.youtube.com/watch?v=FMcExVE15a4" },
      { id: "w10d0t3", text: "📖 Glossary: Context Engineering", glossary: "g_context_engineering" },
    ],
  },
  {
    week: 10, day: 1, phase: 5,
    tasks: [
      { id: "w10d1t1", text: "Kaggle Day 4 — Read 'Agent Quality' whitepaper (observability + evals)", link: "https://github.com/sdivyanshu90/5-Day-AI-Agents-Intensive-Course-with-Google" },
      { id: "w10d1t2", text: "Codelab Day 4a — Implement observability to debug your agents", link: "https://github.com/sdivyanshu90/5-Day-AI-Agents-Intensive-Course-with-Google" },
      { id: "w10d1t3", text: "📖 Glossary: Observability (Logs, Traces, Metrics)", glossary: "g_observability" },
    ],
  },
  {
    week: 10, day: 2, phase: 5,
    tasks: [
      { id: "w10d2t1", text: "Codelab Day 4b — Evaluate your agents (LLM-as-a-Judge)", link: "https://github.com/sdivyanshu90/5-Day-AI-Agents-Intensive-Course-with-Google" },
      { id: "w10d2t2", text: "Watch Day 4 Unit Summary podcast", link: "https://www.youtube.com/watch?v=LFQRy-Ci-lk" },
      { id: "w10d2t3", text: "📖 Glossary: LLM-as-a-Judge + Human-in-the-Loop", glossary: "g_llm_judge" },
    ],
  },
  {
    week: 10, day: 3, phase: 5,
    tasks: [
      { id: "w10d3t1", text: "Kaggle Day 5 — Read 'Prototype to Production' whitepaper", link: "https://www.kaggle.com/whitepaper-prototype-to-production" },
      { id: "w10d3t2", text: "Codelab Day 5a — Use A2A Protocol to have agents interact", link: "https://www.kaggle.com/code/divanshu22/day-5a-agent2agent-communication" },
      { id: "w10d3t3", text: "📖 Glossary: Agent2Agent (A2A) Protocol", glossary: "g_a2a" },
    ],
  },
  {
    week: 10, day: 4, phase: 5,
    tasks: [
      { id: "w10d4t1", text: "FINAL EXTENSION — Refactor your chess trainer as a multi-agent system: planner + analyzer + coach", link: null },
      { id: "w10d4t2", text: "Add observability (Langfuse free tier) + evals to track quality across prompt iterations", link: "https://langfuse.com" },
      { id: "w10d4t3", text: "📖 Glossary: Vibe Coding — try building a small feature using only natural language", glossary: "g_vibe_coding" },
    ],
  },
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const LEARNING_DAYS = [0, 1, 2, 3, 4]; // Sun–Thu

// The roadmap starts May 4, 2026 (Sunday)
const ROADMAP_START = new Date(2026, 4, 4); // month is 0-indexed

function getRoadmapDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const s = new Date(ROADMAP_START);
  s.setHours(0, 0, 0, 0);
  const diff = Math.floor((d - s) / 86400000);
  return diff;
}

// Map each calendar date to the week/day slot of learning
function getLearningSlot(date) {
  const dow = date.getDay();
  if (!LEARNING_DAYS.includes(dow)) return null; // Fri/Sat = rest

  const rdayAbs = getRoadmapDay(date);
  if (rdayAbs < 0) return null;

  // Count how many learning days have passed since start
  let learningDayCount = 0;
  const s = new Date(ROADMAP_START);
  for (let i = 0; i < rdayAbs; i++) {
    const d = new Date(s);
    d.setDate(s.getDate() + i);
    if (LEARNING_DAYS.includes(d.getDay())) learningDayCount++;
  }

  const week = Math.floor(learningDayCount / 5) + 1;
  const dayIndex = learningDayCount % 5;
  return { week, dayIndex };
}

function getTasksForDate(date) {
  const slot = getLearningSlot(date);
  if (!slot) return null;
  const { week, dayIndex } = slot;
  const found = DAILY_TASKS_TEMPLATE.find(t => t.week === week && t.day === dayIndex);
  return found || null;
}

function getWeeksInMonth(year, month) {
  const weeks = [];
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);

  let current = new Date(first);
  // Go back to Sunday
  current.setDate(current.getDate() - current.getDay());

  while (current <= last || current.getDay() !== 0) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      week.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    weeks.push(week);
    if (current > last && current.getDay() === 0) break;
  }
  return weeks;
}

function fmt(date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function today() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

const PHASE_COLORS = { 1: "#38bdf8", 2: "#818cf8", 3: "#34d399", 4: "#fb923c", 5: "#ec4899" };

// ─── STORAGE ──────────────────────────────────────────────────────────────────
function loadState() {
  try {
    const raw = localStorage.getItem("ai-tracker-v2");
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}
function saveState(s) {
  try { localStorage.setItem("ai-tracker-v2", JSON.stringify(s)); } catch {}
}

// ─── STYLES ──────────────────────────────────────────────────────────────────
const G = {
  bg: "#f0f0f7",
  surface: "#e8e8f2",
  card: "#ffffff",
  border: "#d8d8e8",
  borderLight: "#c8c8dc",
  text: "#1a1a2e",
  muted: "#7070a0",
  mutedLight: "#505080",
  accent: "#6055e0",
  accentLight: "#7c6af7",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Manrope:wght@400;500;600;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body, #root, .app-root { background: #f2f2f8 !important; color: #1a1a2e !important; }
  body {
    font-family: 'Manrope', sans-serif;
    min-height: 100vh;
    background: #f2f2f8 !important;
  }
  .app {
    background: #f2f2f8 !important;
    color: #1a1a2e !important;
  }

  @keyframes fadeIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
  @keyframes slideIn { from { opacity:0; transform:translateX(20px); } to { opacity:1; transform:translateX(0); } }
  @keyframes checkPop { 0% { transform:scale(1); } 40% { transform:scale(1.3); } 100% { transform:scale(1); } }

  .app {
    max-width: 1100px;
    margin: 0 auto;
    padding: 24px 16px 64px;
  }

  .topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 32px;
    flex-wrap: wrap;
    gap: 12px;
  }

  .logo {
    font-family: 'DM Mono', monospace;
    font-size: 12px;
    color: ${G.accent};
    letter-spacing: 0.12em;
  }

  .phase-pills {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
  }

  .phase-pill {
    font-family: 'DM Mono', monospace;
    font-size: 10px;
    padding: 3px 10px;
    border-radius: 20px;
    border: 1px solid;
    opacity: 0.7;
  }

  .main-grid {
    display: grid;
    grid-template-columns: 1fr 340px;
    gap: 20px;
    align-items: start;
  }

  @media (max-width: 820px) {
    .main-grid { grid-template-columns: 1fr; }
  }

  /* ── CALENDAR ── */
  .cal-wrap {
    background: ${G.card};
    border: 1px solid ${G.border};
    border-radius: 18px;
    overflow: hidden;
    animation: fadeIn 0.4s ease;
  }

  .cal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 18px 20px;
    border-bottom: 1px solid ${G.border};
  }

  .cal-month {
    font-size: 16px;
    font-weight: 700;
    letter-spacing: -0.01em;
  }

  .cal-nav {
    display: flex;
    gap: 8px;
  }

  .nav-btn {
    width: 30px; height: 30px;
    border-radius: 8px;
    border: 1px solid ${G.border};
    background: ${G.surface};
    color: ${G.text};
    cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    font-size: 14px;
    transition: all 0.15s;
  }
  .nav-btn:hover { border-color: ${G.accent}; color: ${G.accent}; }

  .cal-days-header {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    border-bottom: 1px solid ${G.border};
  }

  .cal-day-label {
    text-align: center;
    padding: 10px 0;
    font-family: 'DM Mono', monospace;
    font-size: 10px;
    letter-spacing: 0.1em;
    color: ${G.muted};
  }
  .cal-day-label.learning { color: ${G.accent}; }

  .cal-grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
  }

  .cal-cell {
    border-right: 1px solid ${G.border};
    border-bottom: 1px solid ${G.border};
    padding: 8px;
    min-height: 78px;
    cursor: pointer;
    transition: background 0.15s;
    position: relative;
  }
  .cal-cell:nth-child(7n) { border-right: none; }
  .cal-cell.other-month { opacity: 0.3; pointer-events: none; }
  .cal-cell.rest-day { background: rgba(0,0,0,0.04); cursor: default; }
  .cal-cell.rest-day:hover { background: rgba(0,0,0,0.04); }
  .cal-cell:hover:not(.rest-day):not(.other-month) { background: rgba(96,85,224,0.06); }
  .cal-cell.selected { background: rgba(96,85,224,0.1) !important; }
  .cal-cell.today-cell { outline: 1px solid rgba(96,85,224,0.4); outline-offset: -2px; }

  .cell-date {
    font-family: 'DM Mono', monospace;
    font-size: 12px;
    color: ${G.mutedLight};
    margin-bottom: 4px;
  }
  .cell-date.today-num {
    color: ${G.accentLight};
    font-weight: 600;
  }
  .cell-date.past { color: ${G.muted}; }

  .cell-phase-dot {
    width: 5px; height: 5px;
    border-radius: 50%;
    display: inline-block;
    margin-right: 4px;
  }

  .cell-tasks {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .cell-task-pip {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 9px;
    color: ${G.muted};
    line-height: 1.3;
  }

  .pip-check {
    width: 8px; height: 8px;
    border-radius: 2px;
    border: 1px solid;
    flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
  }
  .pip-check.done { font-size: 6px; }

  .cell-rest-label {
    font-family: 'DM Mono', monospace;
    font-size: 9px;
    color: ${G.muted};
    opacity: 0.5;
    margin-top: 4px;
  }

  .overflow-pip {
    font-family: 'DM Mono', monospace;
    font-size: 9px;
    color: ${G.muted};
    margin-top: 2px;
  }

  /* ── SIDE PANEL ── */
  .side-panel {
    display: flex;
    flex-direction: column;
    gap: 16px;
    animation: slideIn 0.4s ease;
  }

  .panel-card {
    background: ${G.card};
    border: 1px solid ${G.border};
    border-radius: 16px;
    overflow: hidden;
  }

  .panel-header {
    padding: 16px 18px 12px;
    border-bottom: 1px solid ${G.border};
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .panel-date {
    font-size: 14px;
    font-weight: 700;
  }

  .panel-phase-tag {
    font-family: 'DM Mono', monospace;
    font-size: 9px;
    padding: 3px 9px;
    border-radius: 20px;
    border: 1px solid;
    letter-spacing: 0.08em;
  }

  .task-list {
    padding: 12px 16px 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .task-item {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 11px 13px;
    background: ${G.surface};
    border: 1px solid ${G.border};
    border-radius: 10px;
    transition: all 0.15s;
    cursor: pointer;
  }
  .task-item:hover { border-color: ${G.borderLight}; }
  .task-item.done-task { opacity: 0.5; }

  .task-checkbox {
    width: 18px; height: 18px;
    border-radius: 5px;
    border: 2px solid ${G.borderLight};
    flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    font-size: 10px;
    transition: all 0.2s;
    margin-top: 1px;
  }
  .task-checkbox.checked {
    animation: checkPop 0.3s ease;
  }

  .task-text-wrap {
    flex: 1;
    min-width: 0;
  }

  .task-text {
    font-size: 13px;
    font-weight: 500;
    line-height: 1.4;
    color: ${G.text};
  }
  .done-task .task-text { text-decoration: line-through; color: ${G.muted}; }

  .task-link {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-family: 'DM Mono', monospace;
    font-size: 10px;
    color: ${G.accent};
    text-decoration: none;
    margin-top: 4px;
    opacity: 0.8;
    transition: opacity 0.15s;
  }
  .task-link:hover { opacity: 1; }

  .no-tasks {
    padding: 24px 18px;
    text-align: center;
    color: ${G.muted};
    font-size: 13px;
    line-height: 1.6;
  }

  .rest-msg {
    padding: 20px 18px;
    text-align: center;
  }

  .rest-icon { font-size: 28px; margin-bottom: 8px; }
  .rest-title { font-size: 14px; font-weight: 700; margin-bottom: 4px; }
  .rest-sub { font-size: 12px; color: ${G.muted}; line-height: 1.5; }

  /* ── PROGRESS CARD ── */
  .progress-card {
    padding: 16px 18px;
  }

  .prog-title {
    font-family: 'DM Mono', monospace;
    font-size: 10px;
    color: ${G.muted};
    letter-spacing: 0.1em;
    text-transform: uppercase;
    margin-bottom: 14px;
  }

  .prog-phase-row {
    margin-bottom: 12px;
  }

  .prog-phase-label {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    margin-bottom: 5px;
  }

  .prog-bar-track {
    height: 4px;
    background: ${G.border};
    border-radius: 2px;
    overflow: hidden;
  }
  .prog-bar-fill {
    height: 100%;
    border-radius: 2px;
    transition: width 0.5s ease;
  }

  .streak-row {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 14px;
    padding-top: 14px;
    border-top: 1px solid ${G.border};
  }

  .streak-val {
    font-family: 'DM Mono', monospace;
    font-size: 22px;
    font-weight: 500;
    color: #fbbf24;
  }

  .streak-label {
    font-size: 12px;
    color: ${G.muted};
    line-height: 1.4;
  }

  /* ── CARRIED OVER BADGE ── */
  .carried-badge {
    font-family: 'DM Mono', monospace;
    font-size: 9px;
    color: #fbbf24;
    background: rgba(251,191,36,0.1);
    border: 1px solid rgba(251,191,36,0.25);
    border-radius: 6px;
    padding: 2px 7px;
    margin-left: 6px;
  }

  .panel-day-nav {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .day-nav-btn {
    width: 26px; height: 26px;
    border-radius: 7px;
    border: 1px solid ${G.border};
    background: ${G.surface};
    color: ${G.mutedLight};
    cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    font-size: 12px;
    transition: all 0.15s;
  }
  .day-nav-btn:hover { border-color: ${G.accent}; color: ${G.accent}; }

  /* ── GLOSSARY MODAL ── */
  .glossary-modal-bg {
    position: fixed;
    inset: 0;
    background: rgba(20, 20, 40, 0.4);
    backdrop-filter: blur(4px);
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    animation: fadeIn 0.2s ease;
  }

  .glossary-modal {
    background: ${G.card};
    border: 1px solid ${G.border};
    border-radius: 18px;
    max-width: 580px;
    width: 100%;
    max-height: 85vh;
    overflow-y: auto;
    box-shadow: 0 20px 60px rgba(0,0,0,0.15);
    animation: fadeIn 0.3s ease;
  }

  .glossary-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    padding: 22px 24px 16px;
    border-bottom: 1px solid ${G.border};
  }

  .glossary-term-title {
    font-size: 22px;
    font-weight: 800;
    color: ${G.text};
    margin-bottom: 6px;
    line-height: 1.2;
  }

  .glossary-phase-label {
    font-family: 'DM Mono', monospace;
    font-size: 10px;
    padding: 3px 9px;
    border-radius: 20px;
    border: 1px solid;
    letter-spacing: 0.08em;
    display: inline-block;
  }

  .glossary-close {
    width: 30px; height: 30px;
    border-radius: 50%;
    border: 1px solid ${G.border};
    background: ${G.surface};
    color: ${G.mutedLight};
    cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    font-size: 14px;
    flex-shrink: 0;
    transition: all 0.15s;
  }
  .glossary-close:hover { border-color: ${G.accent}; color: ${G.accent}; }

  .glossary-body {
    padding: 18px 24px 22px;
  }

  .glossary-section {
    margin-bottom: 18px;
  }

  .glossary-section-title {
    font-family: 'DM Mono', monospace;
    font-size: 10px;
    color: ${G.muted};
    letter-spacing: 0.1em;
    text-transform: uppercase;
    margin-bottom: 8px;
  }

  .glossary-short {
    font-size: 15px;
    line-height: 1.55;
    color: ${G.text};
    font-weight: 500;
    background: ${G.surface};
    padding: 14px 16px;
    border-radius: 10px;
    border-left: 3px solid ${G.accent};
  }

  .glossary-long {
    font-size: 14px;
    line-height: 1.65;
    color: ${G.muted};
  }
  .glossary-long p {
    margin-bottom: 12px;
  }
  .glossary-long p:last-child {
    margin-bottom: 0;
  }
  .glossary-long .bullet {
    padding-left: 14px;
    text-indent: -10px;
  }

  .glossary-related {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .glossary-related-tag {
    font-family: 'DM Mono', monospace;
    font-size: 11px;
    color: ${G.accent};
    background: rgba(96,85,224,0.08);
    border: 1px solid rgba(96,85,224,0.2);
    border-radius: 6px;
    padding: 4px 10px;
  }

  .glossary-mark-done {
    width: 100%;
    margin-top: 18px;
    padding: 12px;
    background: ${G.accent};
    color: white;
    border: none;
    border-radius: 10px;
    font-family: 'Manrope', sans-serif;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.15s;
  }
  .glossary-mark-done:hover { background: ${G.accentLight}; }
  .glossary-mark-done.is-done { background: ${G.surface}; color: ${G.muted}; }

  /* Task styles for glossary */
  .task-item.is-glossary {
    border-left: 3px solid ${G.accent};
  }
  .glossary-icon {
    font-size: 13px;
    color: ${G.accent};
    margin-right: 4px;
  }
`;

// ─── COMPONENT ────────────────────────────────────────────────────────────────
export default function AILearningTracker() {
  const [viewDate, setViewDate] = useState(new Date(2026, 4, 1)); // May 2026
  const [selectedDate, setSelectedDate] = useState(today());
  const [state, setState] = useState(loadState);
  const [openGlossaryId, setOpenGlossaryId] = useState(null);
  const [showGlossaryIndex, setShowGlossaryIndex] = useState(false);

  useEffect(() => { saveState(state); }, [state]);

  const viewYear = viewDate.getFullYear();
  const viewMonth = viewDate.getMonth();
  const weeks = getWeeksInMonth(viewYear, viewMonth);
  const todayDate = today();

  function isTaskDone(taskId) { return !!state[taskId]; }

  function toggleTask(taskId) {
    setState(s => {
      const next = { ...s, [taskId]: !s[taskId] };
      if (!next[taskId]) delete next[taskId];
      return next;
    });
  }

  // Get tasks with carry-over logic
  function getEffectiveTasks(date) {
    const slot = getLearningSlot(date);
    if (!slot) return null;
    const { week, dayIndex } = slot;

    // Gather tasks from current day + any incomplete from previous learning day
    const curr = DAILY_TASKS_TEMPLATE.find(t => t.week === week && t.day === dayIndex);
    if (!curr) return null;

    // Find previous learning day
    const prevSlot = week === 1 && dayIndex === 0 ? null :
      dayIndex === 0 ? { week: week - 1, dayIndex: 4 } : { week, dayIndex: dayIndex - 1 };

    let carriedTasks = [];
    if (prevSlot) {
      const prev = DAILY_TASKS_TEMPLATE.find(t => t.week === prevSlot.week && t.day === prevSlot.dayIndex);
      if (prev) {
        carriedTasks = prev.tasks.filter(t => !isTaskDone(t.id)).map(t => ({ ...t, carried: true }));
      }
    }

    return {
      phase: curr.phase,
      tasks: [...carriedTasks, ...curr.tasks],
    };
  }

  // Progress per phase
  function phaseProgress(phaseId) {
    const phaseTasks = DAILY_TASKS_TEMPLATE.filter(d => d.phase === phaseId).flatMap(d => d.tasks);
    if (!phaseTasks.length) return 0;
    const done = phaseTasks.filter(t => isTaskDone(t.id)).length;
    return Math.round((done / phaseTasks.length) * 100);
  }

  // Streak calculation
  function calcStreak() {
    let streak = 0;
    let check = new Date(todayDate);
    while (true) {
      const dow = check.getDay();
      if (!LEARNING_DAYS.includes(dow)) {
        check.setDate(check.getDate() - 1);
        continue;
      }
      const eff = getEffectiveTasks(check);
      if (!eff) break;
      const allDone = eff.tasks.every(t => isTaskDone(t.id));
      if (!allDone && fmt(check) !== fmt(todayDate)) break;
      if (allDone) streak++;
      check.setDate(check.getDate() - 1);
    }
    return streak;
  }

  const selectedSlot = getLearningSlot(selectedDate);
  const selectedDow = selectedDate.getDay();
  const isRest = !LEARNING_DAYS.includes(selectedDow);
  const effectiveTasks = !isRest ? getEffectiveTasks(selectedDate) : null;

  function prevMonth() {
    setViewDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  }
  function nextMonth() {
    setViewDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  }

  function prevDay() {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() - 1);
    setSelectedDate(d);
    if (d.getMonth() !== viewMonth || d.getFullYear() !== viewYear) {
      setViewDate(new Date(d.getFullYear(), d.getMonth(), 1));
    }
  }
  function nextDay() {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + 1);
    setSelectedDate(d);
    if (d.getMonth() !== viewMonth || d.getFullYear() !== viewYear) {
      setViewDate(new Date(d.getFullYear(), d.getMonth(), 1));
    }
  }

  const streak = calcStreak();

  // Cell rendering
  function renderCell(date) {
    const isCurrentMonth = date.getMonth() === viewMonth;
    const isToday = fmt(date) === fmt(todayDate);
    const isSelected = fmt(date) === fmt(selectedDate);
    const dow = date.getDay();
    const isRestDay = !LEARNING_DAYS.includes(dow);
    const isPast = date < todayDate;
    const slot = getLearningSlot(date);
    const dayTasks = slot ? DAILY_TASKS_TEMPLATE.find(t => t.week === slot.week && t.day === slot.dayIndex) : null;

    let classes = "cal-cell";
    if (!isCurrentMonth) classes += " other-month";
    if (isRestDay) classes += " rest-day";
    if (isSelected) classes += " selected";
    if (isToday) classes += " today-cell";

    const phaseColor = dayTasks ? PHASE_COLORS[dayTasks.phase] : null;

    return (
      <div
        key={fmt(date)}
        className={classes}
        onClick={() => !isRestDay && isCurrentMonth && setSelectedDate(date)}
      >
        <div className={`cell-date${isToday ? " today-num" : isPast ? " past" : ""}`}>
          {phaseColor && <span className="cell-phase-dot" style={{ background: phaseColor }} />}
          {date.getDate()}
        </div>
        {isRestDay && <div className="cell-rest-label">rest</div>}
        {dayTasks && (
          <div className="cell-tasks">
            {dayTasks.tasks.slice(0, 2).map(t => (
              <div key={t.id} className="cell-task-pip">
                <span
                  className="pip-check"
                  style={{
                    borderColor: isTaskDone(t.id) ? phaseColor : G.borderLight,
                    background: isTaskDone(t.id) ? phaseColor + "33" : "transparent",
                    color: phaseColor,
                  }}
                >
                  {isTaskDone(t.id) ? "✓" : ""}
                </span>
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 58 }}>
                  {t.text.split("—")[0].trim().slice(0, 22)}
                </span>
              </div>
            ))}
            {dayTasks.tasks.length > 2 && (
              <div className="overflow-pip">+{dayTasks.tasks.length - 2} more</div>
            )}
          </div>
        )}
      </div>
    );
  }

  const selDateStr = selectedDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  return (
    <>
      <style>{css}</style>
      <div className="app app-root" style={{ background: "#f2f2f8", minHeight: "100vh", color: "#1a1a2e" }}>
        <div className="topbar">
          <span className="logo">// AI_LEARNING_TRACKER</span>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <div className="phase-pills">
              {PHASES.map(p => (
                <span key={p.id} className="phase-pill" style={{ color: p.color, borderColor: p.color + "44", background: p.colorDim }}>
                  {p.id}. {p.title.split("—")[0].trim().split(" ").slice(0,2).join(" ")}
                </span>
              ))}
            </div>
            <button
              onClick={() => setShowGlossaryIndex(true)}
              style={{
                padding: "6px 12px",
                borderRadius: 8,
                border: `1px solid ${G.border}`,
                background: G.card,
                color: G.accent,
                fontFamily: "'DM Mono', monospace",
                fontSize: 11,
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              📖 Glossary ({GLOSSARY.length})
            </button>
          </div>
        </div>

        <div className="main-grid">
          {/* CALENDAR */}
          <div className="cal-wrap">
            <div className="cal-header">
              <span className="cal-month">
                {viewDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
              </span>
              <div className="cal-nav">
                <button className="nav-btn" onClick={prevMonth}>‹</button>
                <button className="nav-btn" onClick={() => { setViewDate(new Date(todayDate.getFullYear(), todayDate.getMonth(), 1)); setSelectedDate(todayDate); }}>today</button>
                <button className="nav-btn" onClick={nextMonth}>›</button>
              </div>
            </div>
            <div className="cal-days-header">
              {DAYS_OF_WEEK.map((d, i) => (
                <div key={d} className={`cal-day-label${LEARNING_DAYS.includes(i) ? " learning" : ""}`}>{d}</div>
              ))}
            </div>
            <div className="cal-grid">
              {weeks.flatMap(week => week.map(date => renderCell(date)))}
            </div>
          </div>

          {/* SIDE PANEL */}
          <div className="side-panel">
            {/* DAY DETAIL */}
            <div className="panel-card">
              <div className="panel-header">
                <div>
                  <div className="panel-date">{selDateStr}</div>
                  {effectiveTasks && (
                    <div style={{ fontSize: 11, color: G.muted, marginTop: 2, fontFamily: "'DM Mono', monospace" }}>
                      Week {selectedSlot?.week} · Day {selectedSlot?.dayIndex + 1}
                    </div>
                  )}
                </div>
                <div className="panel-day-nav">
                  <button className="day-nav-btn" onClick={prevDay}>‹</button>
                  <button className="day-nav-btn" onClick={nextDay}>›</button>
                  {effectiveTasks && (
                    <span className="panel-phase-tag" style={{ color: PHASE_COLORS[effectiveTasks.phase], borderColor: PHASE_COLORS[effectiveTasks.phase] + "44", background: PHASE_COLORS[effectiveTasks.phase] + "15" }}>
                      Phase {effectiveTasks.phase}
                    </span>
                  )}
                </div>
              </div>

              {isRest && (
                <div className="rest-msg">
                  <div className="rest-icon">{selectedDow === 5 ? "🌙" : "☀️"}</div>
                  <div className="rest-title">{DAY_NAMES[selectedDow]} — Rest Day</div>
                  <div className="rest-sub">No learning scheduled.<br/>Fridays & Saturdays are off.<br/>Recharge for the week ahead.</div>
                </div>
              )}

              {!isRest && !effectiveTasks && (
                <div className="no-tasks">
                  <div style={{ fontSize: 24, marginBottom: 8 }}>📅</div>
                  This day is before the roadmap starts<br />or beyond the current schedule.
                </div>
              )}

              {!isRest && effectiveTasks && (
                <div className="task-list">
                  {effectiveTasks.tasks.map(task => {
                    const done = isTaskDone(task.id);
                    const isGlossary = !!task.glossary;
                    return (
                      <div
                        key={task.id}
                        className={`task-item${done ? " done-task" : ""}${isGlossary ? " is-glossary" : ""}`}
                        onClick={() => isGlossary ? setOpenGlossaryId(task.glossary) : toggleTask(task.id)}
                      >
                        <div
                          className={`task-checkbox${done ? " checked" : ""}`}
                          style={{
                            borderColor: done ? PHASE_COLORS[effectiveTasks.phase] : G.borderLight,
                            background: done ? PHASE_COLORS[effectiveTasks.phase] : "transparent",
                            color: done ? "#000" : "transparent",
                          }}
                          onClick={e => {
                            e.stopPropagation();
                            toggleTask(task.id);
                          }}
                        >
                          ✓
                        </div>
                        <div className="task-text-wrap">
                          <div className="task-text">
                            {task.text}
                            {task.carried && <span className="carried-badge">carried over</span>}
                          </div>
                          {task.link && (
                            <a
                              className="task-link"
                              href={task.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={e => e.stopPropagation()}
                            >
                              ↗ open resource
                            </a>
                          )}
                          {isGlossary && (
                            <span
                              className="task-link"
                              onClick={e => {
                                e.stopPropagation();
                                setOpenGlossaryId(task.glossary);
                              }}
                              style={{ cursor: "pointer" }}
                            >
                              ↗ read definition
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* PROGRESS CARD */}
            <div className="panel-card">
              <div className="progress-card">
                <div className="prog-title">Roadmap Progress</div>
                {PHASES.map(p => {
                  const pct = phaseProgress(p.id);
                  return (
                    <div key={p.id} className="prog-phase-row">
                      <div className="prog-phase-label">
                        <span style={{ color: p.color, fontSize: 11, fontWeight: 600 }}>Phase {p.id} — {p.title.split("—")[0].trim()}</span>
                        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: G.muted }}>{pct}%</span>
                      </div>
                      <div className="prog-bar-track">
                        <div className="prog-bar-fill" style={{ width: `${pct}%`, background: p.color }} />
                      </div>
                    </div>
                  );
                })}
                <div className="streak-row">
                  <span className="streak-val">🔥{streak}</span>
                  <div className="streak-label">
                    <strong style={{ color: G.text }}>day streak</strong><br />
                    <span>consecutive learning days completed</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* GLOSSARY MODAL */}
        {openGlossaryId && (() => {
          const term = GLOSSARY.find(g => g.id === openGlossaryId);
          if (!term) return null;
          const phaseColor = PHASE_COLORS[term.phase];
          const isLearned = !!state[`learned_${term.id}`];
          return (
            <div className="glossary-modal-bg" onClick={() => setOpenGlossaryId(null)}>
              <div className="glossary-modal" onClick={e => e.stopPropagation()}>
                <div className="glossary-header">
                  <div>
                    <div className="glossary-term-title">{term.term}</div>
                    <span
                      className="glossary-phase-label"
                      style={{
                        color: phaseColor,
                        borderColor: phaseColor + "44",
                        background: phaseColor + "15",
                      }}
                    >
                      Phase {term.phase}
                    </span>
                  </div>
                  <button className="glossary-close" onClick={() => setOpenGlossaryId(null)}>✕</button>
                </div>

                <div className="glossary-body">
                  <div className="glossary-section">
                    <div className="glossary-section-title">Quick Definition</div>
                    <div className="glossary-short">{term.short}</div>
                  </div>

                  <div className="glossary-section">
                    <div className="glossary-section-title">In Depth</div>
                    <div className="glossary-long">
                      {term.long.split("\n\n").map((para, i) => (
                        <p key={i}>
                          {para.split("\n").map((line, j) => {
                            const isBullet = line.trim().startsWith("•");
                            return (
                              <span key={j} className={isBullet ? "bullet" : ""} style={{ display: "block" }}>
                                {line}
                              </span>
                            );
                          })}
                        </p>
                      ))}
                    </div>
                  </div>

                  {term.related && term.related.length > 0 && (
                    <div className="glossary-section">
                      <div className="glossary-section-title">Related</div>
                      <div className="glossary-related">
                        {term.related.map(r => (
                          <span key={r} className="glossary-related-tag">{r}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    className={`glossary-mark-done${isLearned ? " is-done" : ""}`}
                    onClick={() => {
                      setState(s => {
                        const key = `learned_${term.id}`;
                        const next = { ...s, [key]: !s[key] };
                        if (!next[key]) delete next[key];
                        return next;
                      });
                    }}
                  >
                    {isLearned ? "✓ Marked as learned" : "Mark as learned"}
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

        {/* GLOSSARY INDEX MODAL */}
        {showGlossaryIndex && (
          <div className="glossary-modal-bg" onClick={() => setShowGlossaryIndex(false)}>
            <div className="glossary-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 620 }}>
              <div className="glossary-header">
                <div>
                  <div className="glossary-term-title">📖 AI Glossary</div>
                  <div style={{ fontSize: 12, color: G.muted, marginTop: 4 }}>
                    {GLOSSARY.length} terms · short readings (2-5 min each)
                  </div>
                </div>
                <button className="glossary-close" onClick={() => setShowGlossaryIndex(false)}>✕</button>
              </div>
              <div className="glossary-body">
                {PHASES.map(phase => {
                  const terms = GLOSSARY.filter(g => g.phase === phase.id);
                  if (terms.length === 0) return null;
                  return (
                    <div key={phase.id} style={{ marginBottom: 22 }}>
                      <div style={{
                        fontFamily: "'DM Mono', monospace",
                        fontSize: 11,
                        color: phase.color,
                        letterSpacing: "0.08em",
                        marginBottom: 10,
                        fontWeight: 600,
                      }}>
                        PHASE {phase.id} — {phase.title.toUpperCase()}
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        {terms.map(t => {
                          const isLearned = !!state[`learned_${t.id}`];
                          return (
                            <div
                              key={t.id}
                              onClick={() => {
                                setShowGlossaryIndex(false);
                                setOpenGlossaryId(t.id);
                              }}
                              style={{
                                padding: "10px 14px",
                                background: G.surface,
                                border: `1px solid ${G.border}`,
                                borderLeft: `3px solid ${phase.color}`,
                                borderRadius: 8,
                                cursor: "pointer",
                                transition: "all 0.15s",
                                opacity: isLearned ? 0.65 : 1,
                              }}
                              onMouseEnter={e => e.currentTarget.style.borderColor = phase.color}
                              onMouseLeave={e => e.currentTarget.style.borderColor = G.border}
                            >
                              <div style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 8,
                              }}>
                                <span style={{ fontWeight: 600, fontSize: 14, color: G.text }}>
                                  {isLearned && <span style={{ color: phase.color, marginRight: 6 }}>✓</span>}
                                  {t.term}
                                </span>
                              </div>
                              <div style={{ fontSize: 12, color: G.muted, marginTop: 4, lineHeight: 1.4 }}>
                                {t.short.slice(0, 90)}{t.short.length > 90 ? "…" : ""}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
