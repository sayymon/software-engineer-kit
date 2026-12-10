---
id: estudo_por_necessidade_e_projeto_impossivel
tipo: abordagem
source_hash: 5e21861ef816c0ac012543b9bf444f360b26a73c166433228f1aef0dbf41a82b
nome: "How to study without forgetting: need and the impossible project"
descricao: Study technology from a clear need and practice in a personal project far beyond your current ability, one that never ends and takes each new subject as a real problem.
exemplo: "Instead of watching hours of lessons on caching and forgetting them in weeks, the person fills the database of their impossible project with tens of millions of rows, watches the queries slow down, measures, adds a cache and handles invalidation."
quando_usar:
  - When starting a new subject, to decide why, what for and where to begin.
  - When work does not let you apply what you study, for lack of autonomy or because of a legacy system that is hard to change.
  - When studying advanced subjects that do not fit a small exercise, such as scale, consistency, messaging and resilience.
quando_evitar:
  - As an excuse to pile technologies into the project with no problem to solve; every new piece needs an experiment.
  - To replace supervised practice when the risk is real, as in production, people's data or other people's security.
---
# How to study without forgetting: need and the impossible project

Anyone who works with technology knows the scene: hours of study on an advanced subject and, weeks later, almost nothing is left. Most of the time the problem is not memory. It is the way of studying and having nowhere to apply it. This note brings together two practices that tackle both causes: **studying from a need** and **practicing in an impossible project**. It comes from a video by a software architect about his own method (source below); what is the author's opinion is marked as such.

## The problem: study, forget, study again
- School trains you to pass the test: the content is explained, memorized, tested and forgotten. The goal was the grade, and short-term memorization was enough.
- Technology does not work like that. You do not memorize a database, an architecture or a network protocol; you need to understand them and connect ideas. Five years from now you will still need to know how a transaction works, what latency is and the difference between concurrency and parallelism.
- People who study technology the way they studied at school take a course, do exercises, feel they learned, move on to the next subject and enter a loop of studying and forgetting.
- The author calls it "mental obesity": piling up content that never had a use. The person studies a lot, but almost nothing becomes the ability to solve problems.

## Why we forget
- Forgetting is a feature, not a flaw. If the brain kept every face, sign and conversation of the day, thinking would be impossible.
- The synaptic homeostasis hypothesis (Tononi and Cirelli) proposes that, while awake, learning strengthens connections across the brain and that, during sleep, spontaneous activity renormalizes that strength and selects connections, which would help acquire, consolidate and integrate memories. The authors themselves present it as a hypothesis, with open questions.
- According to the author of the video, what tends to reach long-term memory comes with repetition, emotion, usefulness, context, problem solving or survival. The more of these factors, the more likely it stays. Ten hours in a row in front of a subject do not tell the brain that it matters.

## Studying from a need
Before opening a book, documentation or course, answer three questions. Until there is an answer, do not start.
1. Why do I want to learn this?
2. What do I want to be able to do afterwards?
3. What problem does it help me solve?

Example from the video: two people study containers. The first never had an environment problem nor needed to ship an application; they study because someone said it matters. The second spent two days trying to put into production an application that worked on their machine and not on the server, with different versions and settings, and found out that containers solve that. The second one really learns: for them, the subject is the answer to a question that already existed.

Needs that sustain studying:

| Need | Example |
|---|---|
| A real problem | Different environments break the release |
| A career goal | A job in a specific language in six months |
| A knowledge gap | Not understanding how the services of a distributed system talk leads to studying networks |
| A role or seniority you aim for | Architecture, security, data, with the study aligned to that goal |

What does not sustain studying: fear of falling behind, impostor syndrome ("I will only be good once I master everything") and vanity on a professional profile. In those cases there is no problem to solve, and forgetting is almost certain.

## The impossible project
The hardest part is applying what you learn: the company gives no autonomy, or the system is a legacy where almost nothing changes. The usual advice, one small repository per subject, works for the basics, such as practicing a language or object orientation. It does not work for advanced subjects: [[sharding]], replication, messaging, consistency, caching, [[cqrs|CQRS]] and scale do not fit in a simple registration form. It is like carrying a tractor on the back of a bicycle.

The impossible project is a single personal project, light-years ahead of the current ability of whoever starts it, where everything studied over a career fits. For example, rebuilding a video on demand, ride hailing, messaging or retail platform. It is impossible because it is never done, and so it is also infinite: there is always a next piece. It works as a private software engineering lab.

### One thing leads to another
- Want to learn caching? Put a cache in the project, measure before and after and handle invalidation ([[cache_aside|Cache-aside]]).
- Want to learn domain modeling? Split the system into bounded contexts, which naturally become services.
- Want to learn messaging? Make those services talk through events; event-driven architecture comes from there.

### Manufacture the problems
There is no need to wait for the problem to show up at work or to ask permission to solve it:
- **Volume:** insert tens of millions of rows and watch half the queries slow down; find out why and fix it with an index, a cache or more capacity ([[modelagem_indices_e_transacoes|Modeling, indexes and transactions]]).
- **Load:** generate artificial load to simulate millions of users.
- **Failure:** kill an instance in the middle of an operation and see what is lost ([[circuit_breaker|Circuit Breaker]], [[confiabilidade_e_dr|Reliability and disaster recovery]]).
- **Concurrency:** fire simultaneous requests and watch what breaks.

The project becomes a problem-generating machine, and every new lesson on partitioning, queues, caching or containers already has a place to be tested.

### It works at any level
Someone starting out who only knows how to build authentication starts with authentication, with the database they already know. Later, when learning another database, they will have to migrate the data for real, a frequent problem in real life. Migration theory becomes experience: the gap between what the book says and what happens only shows up by doing.

### The yardstick of growth
In three years, the project tells the story of how its author grew: the migrated database, the distributed architecture, load balancing, messaging, caching. It is a better measure than the number of courses finished or technologies listed on a profile.

## Examples by role

| Role | Subject | Experiment in the project |
|---|---|---|
| Dev | Caching | Measure a slow query, add a cache and handle invalidation |
| Dev | Messaging | Split two services and make them talk through events, with reprocessing |
| QA | Load testing | Generate load and find the point where response time degrades ([[teoria_de_testes|Testing theory]]) |
| SRE | Resilience | Kill an instance in the middle of an operation and measure what is lost |
| Data | Modeling and indexes | Insert tens of millions of rows and fix the queries that slow down |
| Security | Authorization | Attack your own project through the most common web application risks and fix what gets through |
| Architecture | Decomposition | Extract bounded contexts from the monolith and record each decision |
| Starting out | First step | Start with authentication and the database you already know |

## Complements
- **Fundamentals first.** The author recommends spending about 80% of study time on fundamentals: processor, memory, storage, operating systems and networks. Technologies change; the fundamentals they run on stay, and whoever knows them learns the new technology faster.
- **Rest and a hobby.** Studying and practicing are the exercise; part of consolidation happens afterwards, in rest and sleep, as the hypothesis above proposes.
- **Studying is still worth it with AI.** To use an assistant well you need to know what to ask and to judge whether the answer is right, and that takes knowing the subject.

## Pitfalls
- A project too small for the advanced subject to fit.
- A subject added with no experiment: the piece enters the project, but no problem was created or measured.
- Measuring progress by courses finished instead of by what the project can now do.
- Studying without answering the three questions.
