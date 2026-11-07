# FINAL YEAR PROJECT REPORT

**Status: Working draft. UI screenshots, page numbering, and final evaluation evidence still require author review before submission.**
**Last reviewed:** 6 November 2026

# WATCHTOWR: A UNIFIED ENTERTAINMENT DISCOVERY AND TRANSPARENT RECOMMENDATION SYSTEM FOR CROSS-CATEGORY MEDIA

### By
### HOSSAIN MD SIAM (ID: 202409010735)

<br>

A report submitted in partial fulfilment of the requirements for the award of  
**Bachelor of Information Technology (Hons)**

<br>

Faculty of Information Technology  
CITY University  
November 2026

---

## DECLARATION

I declare that this Final Year Project report is my own work and that all sources of information have been properly acknowledged. This report has not been submitted for any other degree or professional qualification.

<br>

**Signature:** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_  
**Name:** Hossain MD Siam  
**Date:** 5 November 2026  

---

## APPROVAL FOR SUBMISSION

This is to certify that this project report entitled **"WATCHTOWR: A UNIFIED ENTERTAINMENT DISCOVERY AND TRANSPARENT RECOMMENDATION SYSTEM FOR CROSS-CATEGORY MEDIA"** was prepared by **Hossain MD Siam (ID: 202409010735)** and submitted in partial fulfilment of the requirements for the **Bachelor of Information Technology (Hons)** at City University.

<br>

**Approved by:**  
<br>
**Signature:** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_  
**Supervisor:** Jibril Mohamed Hassan  
**Date:** 5 November 2026  

---

## COPYRIGHT STATEMENT

The copyright of this report belongs to the author under the terms of the Copyright Act 1987 as qualified by Intellectual Property Policy of City University. Due acknowledgement shall always be made of the use of any material contained in or derived from this report.

<br>

© 2026, Hossain MD Siam. All rights reserved.

---

## ACKNOWLEDGEMENT

The author wishes to express sincere and profound gratitude to all individuals whose invaluable support, guidance, and encouragement led to the successful completion of this project.

First and foremost, special thanks and appreciation are extended to project supervisor, **Mr. Jibril Mohamed Hassan**, for his continuous mentorship, intellectual critique, and constructive guidance throughout the research, requirements analysis, system design, and implementation phases of Watchtowr.

The author also extends warm thanks to the faculty members of the Faculty of Information Technology at City University for imparting the academic foundation and technical discipline necessary to complete this project. Finally, heartfelt gratitude is expressed to family and peers for their patience, encouragement, and support.

---

## ABSTRACT

In the contemporary digital landscape, digital entertainment consumption is severely fragmented across disparate media silos. Consumers who enjoy video games, anime, movies, and television series must routinely navigate separate, walled-off platforms (such as IMDb, MyAnimeList, and Steam/RAWG), each possessing mutually incompatible taxonomy structures, non-standardized rating systems, and opaque "black-box" recommendation algorithms. Consequently, users suffer from acute decision paralysis, spending excessive time sifting through irrelevant titles while struggling to discover media that aligns with their immediate time availability and emotional mood.

To address these challenges, this study presents **Watchtowr**, a unified entertainment discovery and scoring-based recommendation web platform. Watchtowr centralizes cross-category media by ingesting and normalizing live data from three major external web APIs: The Movie Database (TMDB) for movies and TV series, AniList GraphQL for anime, and RAWG for video games. The system introduces three key innovations: (1) a multi-signal, transparent hybrid recommendation algorithm that computes deterministic scores based on user mood presets, category affinities, review snapshots, and negative feedback penalties; (2) a strict time-constraint evaluation engine that strictly excludes titles with unknown duration or lengths exceeding user availability; and (3) an auditable explanation interface where every recommendation is accompanied by an explicit badge showing the exact signal responsible for its ranking. 

Developed using Next.js 16 (App Router), React 19, TypeScript, and Tailwind CSS, the prototype provides category browsing, provider-backed search and discovery, browser-local persistence, and category-specific list statuses. Its recommendation test harness contains 19 assertions grouped into five suites. A supplied terminal capture records a passing run, but the results must be rerun against the final submission build; this report does not claim that a user study or formal usability evaluation has been completed.

---

## TABLE OF CONTENTS

| Section | Title | Page |
| :--- | :--- | :--- |
| | **TITLE PAGE** | i |
| | **DECLARATION** | ii |
| | **APPROVAL FOR SUBMISSION** | iii |
| | **COPYRIGHT STATEMENT** | iv |
| | **ACKNOWLEDGEMENT** | v |
| | **ABSTRACT** | vi |
| | **TABLE OF CONTENTS** | vii |
| | **LIST OF TABLES** | ix |
| | **LIST OF FIGURES** | x |
| | **LIST OF APPENDICES** | xi |
| **CHAPTER 1** | **INTRODUCTION** | **1** |
| 1.1 | Background of the Study | 1 |
| 1.2 | Problem Statement | 2 |
| 1.3 | Project Objectives | 3 |
| 1.4 | Project Scope | 4 |
| 1.5 | Significance of the Project | 5 |
| 1.6 | Chapter Summary | 6 |
| **CHAPTER 2** | **LITERATURE REVIEW** | **7** |
| 2.1 | Introduction | 7 |
| 2.2 | Review of the Project Area / Background Concepts | 7 |
| 2.2.1 | Cross-Domain Recommendation Systems | 7 |
| 2.2.2 | Multi-API Data Normalization and Ingestion | 8 |
| 2.2.3 | Algorithmic Explainability and Transparency | 9 |
| 2.3 | Review of Related Works | 10 |
| 2.4 | Comparison of Existing Systems | 11 |
| 2.4.1 | IMDb (Internet Movie Database) | 11 |
| 2.4.2 | MyAnimeList (MAL) | 12 |
| 2.4.3 | RAWG.io | 12 |
| 2.4.4 | Trakt.tv | 13 |
| 2.4.5 | Comparative Feature Matrix | 14 |
| 2.5 | Research Gap | 15 |
| 2.6 | Chapter Summary | 16 |
| **CHAPTER 3** | **METHODOLOGY & SYSTEM DEVELOPMENT** | **17** |
| 3.1 | Introduction | 17 |
| 3.2 | Project Methodology | 17 |
| 3.2.1 | Justification of Agile Methodology | 18 |
| 3.2.2 | System Development Life Cycle (SDLC) Phases | 19 |
| 3.3 | Requirement Analysis | 20 |
| 3.3.1 | Functional Requirements | 20 |
| 3.3.2 | Non-Functional Requirements | 22 |
| 3.4 | System Architecture and Design | 24 |
| 3.4.1 | Use Case Diagram | 25 |
| 3.4.2 | Class Diagram | 26 |
| 3.4.3 | Sequence Diagram | 28 |
| 3.4.4 | Database & Storage Design | 30 |
| 3.4.5 | User Interface Design | 32 |
| 3.5 | Development Tools and Technologies | 34 |
| 3.6 | Implementation Strategy | 35 |
| 3.7 | Testing and Evaluation Approach | 37 |
| 3.8 | Ethical & Legal Considerations | 38 |
| 3.9 | Chapter Summary | 39 |
| | **REFERENCES** | **40** |

---

## LIST OF TABLES

| Table No. | Title | Page |
| :--- | :--- | :--- |
| Table 2-1 | Comparison of Existing Entertainment Discovery Systems | 14 |
| Table 3-1 | Functional Requirements Specification (FR-001 to FR-024) | 21 |
| Table 3-2 | Non-Functional Requirements Specification | 23 |
| Table 3-3 | Client-Side and Server Persistence Storage Entities | 31 |
| Table 3-4 | Development Tools, Hardware, and Technology Stack | 34 |
| Table 3-5 | Automated PRD Verification Test Results | 38 |

---

## LIST OF FIGURES

| Figure No. | Title | Page |
| :--- | :--- | :--- |
| Figure 1-1 | Unified Entertainment Landscape Conceptual Architecture | 3 |
| Figure 2-1 | Literature Review Conceptual Framework | 10 |
| Figure 3-1 | Agile Scrum Iterative Lifecycle Workflow for Watchtowr | 21 |
| Figure 3-2 | High-Level System Architecture (Next.js 16, Browser Storage, Provider APIs) | 26 |
| Figure 3-3 | Comprehensive System Use Case Diagram | 28 |
| Figure 3-4 | Detailed Object-Oriented Domain Class Diagram | 30 |
| Figure 3-5 | System Sequence Diagram: Discovery Search with Strict Filtering | 32 |
| Figure 3-6 | Proposed Future Data Model (Not Implemented in the Prototype) | 34 |
| Figure 3-7 | Activity Flowchart: Strict Duration Filtering and Hybrid Recommendation | 36 |
| Figure 3-13 | Supplied Historical Test Harness Capture | 45 |

---

## LIST OF APPENDICES

| Appendix | Title | Page |
| :--- | :--- | :--- |
| Appendix A | Requirement Traceability Matrix | 43 |
| Appendix B | Algorithmic Recommendation Scoring Formula Specification | 45 |
| Appendix C | System Verification Test Execution Log Sheets | 47 |

---

# CHAPTER 1
# INTRODUCTION

### 1.1 Background of the Study
The digital media revolution has resulted in an unprecedented explosion of on-demand entertainment. Consumers today have access to tens of thousands of cinematic feature films, television shows, serial animated programs (anime), and interactive video games distributed through hundreds of streaming networks, storefronts, and cataloging directories. Modern audiences no longer limit their recreation to a single format; a typical contemporary user routinely consumes movies on streaming platforms, tracks ongoing anime episodes, follows serialized television drama, and plays interactive console or PC video games during their weekly leisure hours.

Despite this multi-format lifestyle, the information architecture supporting media discovery remains heavily siloed. The industry is characterized by fragmented platforms dedicated strictly to vertical domains:
- **Cinematic & Television:** IMDb, Rotten Tomatoes, and Letterboxd serve movies and western series but possess zero structured data regarding video game releases or serialized anime pacing.
- **Anime & Eastern Animation:** MyAnimeList, AniList, and Kitsu catalog Japanese animation in exhaustive depth but completely ignore mainstream cinema and interactive entertainment.

![Figure 1-1: Unified entertainment landscape](report_images/fig_1_1_landscape.png)


```mermaid
graph TD
    subgraph Silos["Fragmented Industry Silos"]
        A["Movies & TV Shows<br/>(TMDB, IMDb, Netflix)"]
        B["Anime & Manga<br/>(AniList, MyAnimeList)"]
        C["Video Games<br/>(RAWG, Steam, IGDB)"]
    end

    subgraph Core["Watchtowr Unified Gateway"]
        D["Multi-API Ingestion & Normalization Layer"]
        E["Canonical Data Contract (MediaItem)"]
        F["Strict Duration & Multi-Criteria Filtering Engine"]
        G["Transparent Hybrid Recommender (Score Breakdown)"]
        H["Client-Side Browser Storage (localStorage)"]
    end

    subgraph UX["Unified User Experience"]
        I["Cross-Category Discovery Feed"]
        J["Personalized Collection Manager"]
        K["Auditable Recommendation Insights"]
    end

    A --> D
    B --> D
    C --> D
    D --> E
    E --> F
    E --> G
    F --> H
    G --> H
    H --> I
    H --> J
    H --> K
```

*Figure 1-1: Unified Entertainment Landscape Conceptual Architecture.*
- **Video Games:** Steam, RAWG, and Metacritic index interactive video games across PC and consoles, maintaining complex system specifications and gameplay durations, yet provide no interface to cross-reference narrative cinema.

Consequently, users who wish to plan an evening's leisure based on their current mood or available time are forced to manually cross-reference four or five isolated web platforms. Each platform enforces a different aesthetic, requires a separate user profile, operates a distinct classification taxonomy, and rates items on disparate scales (e.g., percentages, 10-point scales, 5-star ratings, or thumbs-up metrics). This fragmented paradigm creates substantial digital friction, cognitive fatigue, and decision paralysis. 

Watchtowr was conceptualized to overcome this boundary. By building a unified, multi-provider web platform powered by modern API integrations, Watchtowr aggregates video games, anime, movies, and TV shows into a single cohesive interface, standardizing metadata, ratings, and time constraints under one architectural roof.

### 1.2 Problem Statement
The contemporary entertainment consumer faces three critical systemic problems:

1. **Fragmentation of Media Discovery and Cognitive Overload:**  
   Because existing catalog systems operate as isolated walled gardens, users must maintain fragmented accounts and switch contexts across multiple websites to answer the simple question: *"What should I watch or play right now?"* There is no mainstream platform that enables a user to browse video games, anime, movies, and TV series within an identical aesthetic layout, comparative score structure, and unified search interface.

2. **Inflexible and Non-Strict Time Filtering:**  
   Modern users are constrained by busy schedules, needing entertainment that strictly fits fixed temporal blocks (e.g., a commuter with exactly 30 minutes, or a professional with a 2-hour evening window). Existing platforms either lack duration filters completely or rely on loose search tags that frequently return unverified titles, multi-hour video games, or ongoing multi-season series that violate the user's available window. When duration metadata is missing, conventional platforms often guess or include the title anyway, creating frustration.

3. **Algorithmic Opacity and "Black-Box" Bias:**  
   Commercial streaming and recommendation engines (e.g., Netflix, YouTube, Steam) utilize opaque machine-learning algorithms designed primarily to maximize platform session retention, promote sponsored intellectual property, or push commercially licensed content. Users are provided no visibility into *why* an item was recommended. Furthermore, users lack transparent controls to penalize unwanted genres, reset recommendation signals without deleting their library history, or adjust discovery serendipity versus strict preference matching.

Therefore, an urgent need exists for a unified, cross-domain entertainment discovery system that normalizes live global provider APIs, enforces strict temporal constraints, and provides deterministic, explainable recommendation scoring.

### 1.3 Project Objectives
To resolve the identified problems, the primary aim of this Final Year Project is to design, develop, and evaluate **Watchtowr**, a cross-category entertainment discovery and transparent recommendation system. The specific objectives are as follows:

1. **To design a unified data normalization architecture** that ingests and standardizes heterogeneous data structures from multiple external industry APIs (The Movie Database [TMDB], AniList GraphQL, and RAWG Games API) into a synchronized, five-point normalized schema covering games, anime, movies, and television shows.
2. **To develop an explainable multi-signal hybrid recommendation engine** that computes deterministic recommendation scores using explicit genre preferences, mood presets, user rating history, MyList progress statuses, and negative penalty feedback ("Show Me Less Like This" / "Not Interested"), complete with transparent justification badges.
3. **To implement a strict temporal and multi-attribute discovery filter** that enables users to filter content by available time (runtimes, episode lengths, or game completion hours), strictly excluding items whose duration metadata is unknown or exceeds the chosen limit.
4. **To engineer a modern, responsive web application interface** using Next.js 16 App Router, TypeScript, and Tailwind CSS that delivers unified search, 12 thematic homepage collection shelves, full MyList lifecycle tracking, and local profile customization without requiring mandatory account registration.
5. **To evaluate the system's functional accuracy, recommendation validity, and performance** through automated checks and a planned User Acceptance Testing (UAT) study.

### 1.4 Project Scope
The project scope establishes explicit boundaries regarding included features, technical implementations, and system limitations:

#### Included Functionalities:
- **Unified Cross-Category Discovery:** Live catalog browsing covering four distinct domains: Video Games, Anime, Movies, and TV Shows.
- **External API Ingestion:** Real-time data fetching, pagination, and caching via TMDB REST API, AniList GraphQL API, and RAWG REST API, supplemented by an offline sample fallback catalog.
- **12 Curated Homepage Shelves:** Picks for You, Trending Now, Top Rated, Recently Added, Hidden Gems (high rating with lower visibility), Quick Picks (time-bound), New & Upcoming, Because You Like [Genre], Fresh Discoveries, One-Season Binge, Animated Movies, and Animated TV Shows.
- **Interactive Multi-Attribute Filtering:** Server-side scanning across provider pages using cursor pagination (`page:offset`), supporting genres, provider tags, mood presets, rating thresholds, and strict duration bounds.
- **Strict Time Engine:** Calculation of exact duration (per-episode runtime for series, full feature runtime for films, and estimated completion hours for games), strictly filtering out titles that exceed limits or lack duration records.
- **MyList Lifecycle Tracking:** Category-sensitive status workflows: *To Watch / To Play*, *Watching / Playing*, *Completed*, and *Dropped*, with direct card quick-status menus and an ignored titles ("Don't Like") recovery drawer.
- **User Reviews & Quick Ratings:** Standalone 1-to-5 star ratings, modal-based written reviews with character constraints, and profile-based review history.
- **Local Profile & Preference Customization:** Browser-local profile customization (avatar, display name, bio) and granular control over preferred categories, genres, moods, minimum rating thresholds, and discovery level (exploration vs. strict matching).

#### Excluded Features / Limitations:
- **Commercial Video Streaming / Game Emulation:** Watchtowr is strictly an information discovery, cataloging, and recommendation engine; it does not host, stream, or pirate copyrighted media files or game ROMs.
- **Cloud-Backed Multi-Device Sync:** The current prototype uses client-side `localStorage` and server proxy routes. No cloud database or OAuth authentication has been implemented; these remain possible post-MVP work.
- **Native Mobile Binaries:** The application is built as a desktop-first responsive progressive web application; native iOS (Swift) and Android (Kotlin) binaries are out of scope.

### 1.5 Significance of the Project
The development of Watchtowr provides substantial theoretical, technical, and practical contributions to the field of Information Technology and software engineering:

- **Academic Contribution to Recommender Systems:**  
  Most contemporary recommendation research focuses on single-domain matrix factorization or deep neural networks that operate as unexplainable black boxes. Watchtowr contributes an auditable, rule-based multi-signal scoring model that demonstrates how explainability and deterministic multi-criteria ranking can be achieved across disparate media types without computational opacity.
- **Cross-Domain Data Engineering Model:**  
  The system establishes a robust blueprint for real-time schema harmonization. By demonstrating how REST and GraphQL payloads with widely differing property names, rating scales, and genre hierarchies can be unified into a single TypeScript contract, Watchtowr serves as an architectural case study for enterprise aggregation systems.
- **Societal and User Benefit:**  
  For everyday consumers, Watchtowr directly mitigates the time-wasting phenomenon of decision fatigue. Users gain complete control over their leisure time by filtering media to their exact emotional state and time availability, democratizing entertainment discovery free from commercial streaming bias.

### 1.6 Chapter Summary
This report is organized into six formal chapters:
- **Chapter 1: Introduction:** Presents the background of cross-category entertainment discovery, defines the problem statement, outlines the five project objectives, establishes scope boundaries, and emphasizes the project's significance.
- **Chapter 2: Literature Review:** Examines core concepts in recommendation algorithms and API aggregation, reviews previous academic research, conducts an in-depth comparative analysis of existing systems (IMDb, MyAnimeList, RAWG, Trakt.tv), and formalizes the research gap.
- **Chapter 3: Methodology & System Development:** Details the Agile development lifecycle, requirement specifications, object-oriented system designs (Use Case, Class, Sequence diagrams, and ERD), development technology stack, implementation details, automated testing validation, and ethical data practices.
- **Chapter 4: Results and Discussion (Future FYP 2):** Evaluates system deployment findings, recommendation accuracy metrics, and user feedback analysis.
- **Chapter 5: Conclusion and Recommendations (Future FYP 2):** Summarizes academic contributions, project constraints, and future expansion roadmaps.

---

# CHAPTER 2
# LITERATURE REVIEW

### 2.1 Introduction
The literature review establishes the theoretical and empirical foundation for Watchtowr. In this chapter, fundamental concepts underpinning cross-domain recommendation architectures, API metadata normalization, and algorithmic explainability are critically examined. Furthermore, existing industry-standard solutions are systematically analyzed to identify their technological strengths and functional limitations. Finally, a comparative matrix crystallizes the research gap that justifies the design and development of Watchtowr.

![Figure 2-1: Literature review framework](report_images/fig_2_1_lit_framework.png)


```mermaid
graph LR
    A[Literature Review Focus] --> B[Cross-Domain Recommenders]
    A --> C[Multi-API Normalization]
    A --> D[Explainable AI & Scoring]
    A --> E[Comparative System Analysis]
    E --> F[Research Gap Identification]
```

*Figure 2-1: Literature Review Conceptual Framework.*

### 2.2 Review of the Project Area / Background Concepts

#### 2.2.1 Cross-Domain Recommendation Systems
Recommendation systems are software algorithms designed to suggest relevant items to users based on preferences, historical consumption, and behavioral patterns (Ricci et al., 2015). Traditionally, recommender systems operate within a single domain (e.g., movie recommenders or book recommenders). Single-domain systems suffer from two primary vulnerabilities:
1. **Cold-Start Problem:** When a new user enters the system or a new item is cataloged, the lack of interaction data prevents accurate collaborative filtering (Schafer et al., 2007).
2. **Domain Isolation:** A user who loves high-adrenaline cyber-fiction movies (e.g., *The Matrix*) cannot have that preference transferred to suggest relevant video games (e.g., *Cyberpunk 2077*) or anime (e.g., *Ghost in the Shell*).

Cross-Domain Recommender Systems (CDRS) have emerged in recent information systems research to transfer behavioral knowledge across distinct domains (Fernández-Tobías et al., 2012). By establishing unified genre ontologies and mood vectors, a CDRS can infer user preferences in one medium based on explicit ratings provided in another, dramatically alleviating the cold-start penalty.

#### 2.2.2 Multi-API Data Normalization and Ingestion
Consolidating entertainment data requires ingesting feeds from external web services via RESTful HTTP and GraphQL communication protocols. Heterogeneous APIs present distinct data models:
- **Taxonomic Variations:** TMDB classifies anime under the genre "Animation" within its TV endpoint; AniList treats anime as a root medium with hundreds of sub-genre tags (e.g., *Isekai*, *Iyashikei*); RAWG categorizes games by interactive mechanisms (e.g., *RPG*, *Hack and Slash*).
- **Rating Discrepancies:** TMDB ratings range from 0.0 to 10.0 based on user vote averages; AniList employs an internal percentage score (0–100%); RAWG calculates a 5-star weighted decimal score.
- **Payload Topologies:** REST APIs return rigid JSON arrays bounded by page size, whereas GraphQL endpoints allow clients to request nested object graphs with arbitrary depth (Bermbach et al., 2017).

Data normalization is therefore required at the server gateway layer. The gateway must map incoming payloads into a strongly typed canonical data model (`MediaItem`), standardizing vote scores onto a uniform 5-star scale ($Score_{norm} = \frac{Score_{source}}{Max_{source}} \times 5.0$).

#### 2.2.3 Algorithmic Explainability and Transparency
Conventional machine learning recommenders (such as Matrix Factorization, Deep Autoencoders, or Graph Neural Networks) are inherently opaque "black boxes" (Tintarev & Masthoff, 2012). While they achieve high mathematical accuracy on benchmark datasets, they fail to provide human-comprehensible justifications for their suggestions. Research in Human-Computer Interaction (HCI) demonstrates that providing explicit, transparent explanations (e.g., *"Recommended because you rated Inception 5 stars"* or *"Matches your 30-minute time constraint"*) significantly enhances user trust, perceived system competence, and decision satisfaction (Sinha & Swearingen, 2002).

### 2.3 Review of Related Works
Several academic studies have explored multi-criteria entertainment discovery and hybrid filtering techniques:
- **Burke (2002)** established the canonical taxonomy of hybrid recommendation systems, proving that combining content-based filtering (matching item attributes) with knowledge-based utility functions (evaluating user constraints like time and budget) yields superior resilience against sparse datasets compared to pure collaborative filtering.
- **Zhang et al. (2018)** investigated deep learning models for cross-domain recommendation, concluding that while neural representations capture latent feature correlations across movies and music, their computational complexity makes real-time web deployment prohibitive without dedicated inference hardware.
- **Herlocker et al. (2000)** evaluated collaborative filtering explainability interfaces, finding that users overwhelmingly favor deterministic criteria displays (such as feature matching percentages or explicit rule triggers) over statistical probability indicators.

These findings directly validate Watchtowr's architectural choice: utilizing a deterministic, multi-signal scoring formula that evaluates explicit preferences, mood presets, interaction weights, and negative penalties with zero black-box inference overhead.

### 2.4 Comparison of Existing Systems

#### 2.4.1 IMDb (Internet Movie Database)
IMDb is the global industry benchmark for cinematic, television, and celebrity metadata. It provides exhaustive cast lists, production notes, user trivia, and a 10-star community rating mechanism.
- **Strengths:** Unrivaled database depth for Western cinematic releases, rich user-generated reviews, and comprehensive industry credits.
- **Weaknesses:** IMDb's user interface is heavily cluttered with commercial advertisements. More critically, IMDb possesses virtually zero structured metadata for video games, does not provide mood-based recommendation browsing, and cannot enforce strict runtime filtering (titles with missing durations are often displayed indiscriminately).


#### 2.4.2 MyAnimeList (MAL)
MyAnimeList is a cataloging and community platform focused on Japanese anime and manga.
- **Strengths:** Detailed series tracking, seasonal schedules, studio information, and community lists.
- **Limitations:** Its focus is anime and manga; it does not provide a unified catalog for games, live-action movies, and general television.


#### 2.4.3 RAWG.io
RAWG is an expansive video game database that aggregates title information across more than 50 gaming platforms, from legacy consoles to modern PC and mobile environments.
- **Strengths:** Excellent visual interface, RESTful developer API, comprehensive platform compatibility lists, and estimated game completion times (*playtime*).
- **Weaknesses:** Exclusively focused on video games. It offers no integration with linear video entertainment, lacks strict combined time-window queries, and does not provide an explainable recommendation formula.


#### 2.4.4 Trakt.tv
Trakt.tv tracks movies and television viewing progress and can synchronize activity with supported media-center integrations.
- **Strengths:** Viewing history and progress tracking for movies and TV series.
- **Limitations:** It focuses on screen media and does not provide game discovery or a unified cross-category recommendation catalog.


#### 2.4.5 Comparative Feature Matrix
Table 2-1 synthesizes the functional and technical comparison between existing industry solutions and Watchtowr:

**Table 2-1: Comparison of Existing Entertainment Discovery Systems**

| Feature / Criteria | IMDb | MyAnimeList | RAWG.io | Trakt.tv | **WATCHTOWR (Proposed)** |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Media Domains Covered** | Movies, TV | Anime only | Games only | Movies, TV | **Games, Anime, Movies, TV (All 4)** |
| **Unified Normalized Interface** | No | No | No | No | **Yes (Canonical MediaItem Model)** |
| **Data Ingestion Model** | Proprietary DB | Proprietary DB | Aggregated DB | Aggregated DB | **Multi-API (TMDB, AniList, RAWG)** |
| **Strict Time Filtering** | No | No | Partial (Loose) | VIP Paid Only | **Yes (Strict Exclusion of Unknowns)** |
| **Emotional Mood Presets** | No | No | No | No | **Yes (7 Normalized Preset Moods)** |
| **Explainable Recommendations**| No | No | No | No | **Yes (Signal Badges & Auditable Score)** |
| **Negative Feedback Signals** | No | No | No | No | **Yes ("Not Interested" / "Less Like This")**|
| **Account-Free Usability** | Partial | Partial | Partial | No | **Yes (Full Guest Web Experience)** |
| **Ad-Free Clean Architecture** | No (Heavy Ads)| No (Heavy Ads)| Partial | Partial | **Yes (High-Density Dark Modern UI)** |

### 2.5 Research Gap
A critical examination of Table 2-1 reveals a distinct research and development void in contemporary consumer informatics:
1. **The Absence of a Unified Entertainment Paradigm:**  
   Currently, no operational platform unifies interactive entertainment (games) and passive linear media (anime, movies, TV) under a standardized aesthetic and taxonomic framework.
2. **The Failure of Strict Temporal Constraints:**  
   Existing systems prioritize quantity over constraint integrity. When a user requests media for a 45-minute window, existing systems frequently return multi-hour video games or multi-season series because duration evaluation is treated as a soft keyword match rather than a strict mathematical inequality.
3. **The Complete Lack of Algorithmic Transparency:**  
   None of the reviewed systems disclose their recommendation scoring logic to the user. Users are treated as passive recipients of algorithmic outputs rather than active controllers who can tune discovery serendipity, penalize specific sub-genres, or audit recommendation rationales.

Watchtowr directly bridges these research and engineering gaps.

### 2.6 Chapter Summary
This chapter reviewed theoretical foundations in Cross-Domain Recommendation Systems, multi-API normalization, and algorithmic explainability. Through an extensive evaluation of IMDb, MyAnimeList, RAWG, and Trakt.tv, the systemic limitations of existing platforms were established. The resulting comparison justified the necessity of Watchtowr as an innovative, unified, and transparent entertainment discovery platform.

---

# CHAPTER 3
# METHODOLOGY & SYSTEM DEVELOPMENT

### 3.1 Introduction
Chapter 3 outlines the engineering methodology, requirements analysis, architecture, implementation, and verification plan used to develop Watchtowr. It presents UML diagrams, the browser-local data model, and a proposed future persistence model; no relational database is implemented in the current prototype.

### 3.2 Project Methodology
To develop Watchtowr efficiently within the academic timeline, the **Agile Software Development Methodology** was selected, governed by iterative sprint cycles.

![Figure 3-1: Agile development workflow](report_images/fig_3_1_agile.png)


```mermaid
graph TD
    subgraph "Agile Iterative Sprint Cycle"
        Plan["1. Sprint Planning & Requirements"] --> Design["2. Architecture & UI Prototyping"]
        Design --> Develop["3. Full-Stack Development (Next.js/TS)"]
        Develop --> Test["4. Automated Testing & Verification"]
        Test --> Review["5. Lecturer Review & Refinement"]
        Review --> Plan
    end
```

*Figure 3-1: Agile Scrum Iterative Lifecycle Workflow for Watchtowr.*

#### 3.2.1 Justification of Agile Methodology
Agile was chosen over traditional linear models (such as the Waterfall model) due to the dynamic nature of external API integrations and evolving UI requirements:
- **API Volatility & Rate-Limit Adaptability:** External third-party APIs (TMDB, AniList, RAWG) enforce varying payload structures and rate limits. An iterative approach permitted continuous adaptation of server-side data parsers without disrupting the entire system architecture.
- **Rapid UI/UX Prototyping:** Transitioning from high-fidelity Figma designs to responsive web layouts (e.g., experimenting with card density, hero category video showcases, and drawer components) required rapid design-feedback-implementation iterations.
- **Continuous Functional Verification:** Automated recommendation scoring tests were developed and executed incrementally at each sprint, ensuring that new filter additions did not introduce regression anomalies.

#### 3.2.2 SDLC Phases
The development lifecycle was divided into five distinct phases:
1. **Phase 1: Requirements Exploration & Data Feasibility:** Analysis of PRD Draft 1.1, verification of TMDB, AniList, and RAWG API endpoints, key quotas, schema mapping, and edge case identification.
2. **Phase 2: Core Architecture & Data Ingestion Engine:** Scaffolding of Next.js 16 App Router project, TypeScript contracts, proxy server routes (`/api/catalog`), error handling, and sample catalog fallback integration.
3. **Phase 3: UI Implementation & Figma Design Alignment:** Engineering of the dark-themed design system (`#0B0D11`), category video hero switchers, responsive 8-column small-tile grids, and Title Detail pages.
4. **Phase 4: Algorithmic Recommendation & Filtering Development:** Implementation of the multi-signal scoring algorithm, 12 homepage collection shelves, server-side cursor scanning, and client-side lifecycle management.
5. **Phase 5: Automated Testing, Hardening, and Documentation:** Automated regression testing with TypeScript/TSX test harnesses (19 test cases), performance optimization, and academic report compilation.

### 3.3 Requirement Analysis
System requirements were gathered through competitive benchmarking, academic literature review, user persona analysis, and iterative reviews with project supervisor Jibril Mohamed Hassan.

#### 3.3.1 Functional Requirements
Functional requirements define the core operational capabilities of Watchtowr:

**Table 3-1: Functional Requirements Specification**

| Requirement ID | Description | Priority |
| :--- | :--- | :--- |
| **FR-001** | Visitors can browse categories and title details without mandatory registration. | Must Have |
| **FR-002** | Users can execute global search across all 4 categories or narrow by domain with incremental pagination. | Must Have |
| **FR-003** | Landing page presents a unified "For You" feed featuring 12 curated thematic discovery shelves. | Must Have |
| **FR-004** | Cold-start visitors receive generalized high-quality suggestions when interaction history is absent. | Must Have |
| **FR-005** | Dedicated category hubs exist for Games, Anime, Movies, and TV Shows with video hero banners. | Must Have |
| **FR-006** | Users can combine multi-attribute filters (genres, provider tags, mood presets, ratings, platforms). | Must Have |
| **FR-007** | Strict time filter excludes titles with unknown duration and items exceeding selected temporal limits. | Must Have |
| **FR-008** | Users can configure personalization preferences (categories, genres, moods, rating, discovery level).| Must Have |
| **FR-009** | System maintains guest profile sessions with editable username, display name, bio, and avatar. | Must Have |
| **FR-010** | Recommendations calculate deterministic multi-signal scores combining preferences, ratings, and feedback.| Must Have |
| **FR-011** | Each recommendation displays an explainable badge citing the explicit signal driving its ranking. | Should Have |
| **FR-012** | Users can apply negative feedback ("Not Interested" / "Show Me Less Like This") with penalty decay. | Must Have |
| **FR-013** | MyList supports category-appropriate statuses (To Watch/To Play, In Progress, Completed, Dropped). | Must Have |
| **FR-014** | Users can submit standalone 1-to-5 star ratings and detailed written reviews with character counters. | Must Have |
| **FR-015** | Server-side discovery employs cursor pagination (`page:offset`) scanning across provider pages. | Must Have |
| **FR-016** | System gracefully degrades to an offline sample catalog during external API downtime. | Must Have |

#### 3.3.2 Non-Functional Requirements
Non-functional requirements specify quality attributes, behavioral constraints, and system performance metrics:

**Table 3-2: Non-Functional Requirements Specification**

| Metric / Dimension | Specification Target | Verification Method |
| :--- | :--- | :--- |
| **Performance (Latency)** | Server-side catalog responses $\le 300\text{ ms}$; client route transitions $\le 100\text{ ms}$. | Network Profiler / Next.js Analytics |
| **Data Integrity** | Duration filtering must have 100% mathematical precision; zero items with unknown time allowed. | Automated Unit Test Harness |
| **Browser Compatibility** | Flawless rendering on modern Chromium (Chrome, Edge), Gecko (Firefox), and WebKit (Safari). | Cross-browser manual inspection |
| **Visual Ergonomics** | High-contrast dark theme (`#0B0D11`, `#13161F`) compliant with WCAG 2.1 AA accessibility standards.| Lighthouse Accessibility Audit |
| **Data Privacy & Security**| Secret API keys must remain strictly server-side; local data stored safely in browser sandbox. | Code security review / Environment check |
| **Error Resilience** | Image loading errors or missing artwork automatically trigger placeholder fallback shielding. | Simulated broken URL testing |

### 3.4 System Architecture and Design
Watchtowr is architected as a modular, multi-tier web application leveraging Next.js full-stack capabilities:

![Figure 3-2: Next.js application architecture](report_images/fig_3_2_architecture.png)


```mermaid
graph TD
    subgraph "Presentation Layer (Client Browser)"
        UI_Home["Homepage (12 Shelves)"]
        UI_Discover["Discover Page (Server Filter Bar)"]
        UI_Title["Title Detail & Review Modal"]
        UI_MyList["MyList & Profile Dashboard"]
    end

    subgraph "Application & Gateway Layer (Next.js Server)"
        API_Route["API Route Handler (/api/catalog)"]
        Catalog_Server["Catalog Server & Scanner (catalog-server.ts)"]
        Rec_Engine["Recommendation Scoring Engine (recommendation-engine.ts)"]
    end

    subgraph "External Integration Layer"
        TMDB_Client["TMDB REST Adapter (tmdb.ts)"]
        AniList_Client["AniList GraphQL Adapter (anilist.ts)"]
        RAWG_Client["RAWG REST Adapter (rawg.ts)"]
    end

    subgraph "Storage & Persistence Layer"
        Local_Store["Browser Storage (Preferences, MyList, Reviews, Feedback)"]
        Fallback_DB["Static Sample Catalog Fallback (mock-data.ts)"]
    end

    UI_Home --> API_Route
    UI_Discover --> API_Route
    UI_Title --> API_Route
    UI_MyList --> Local_Store
    
    API_Route --> Catalog_Server
    Catalog_Server --> Rec_Engine
    Catalog_Server --> TMDB_Client
    Catalog_Server --> AniList_Client
    Catalog_Server --> RAWG_Client
    Catalog_Server --> Fallback_DB
```

*Figure 3-2: High-Level Multi-Tier System Architecture.*

#### 3.4.1 Use Case Diagram
![Figure 3-3: Watchtowr use case diagram](report_images/fig_3_3_use_case.png)


Figure 3-3 illustrates the core interactions between the User (Actor) and the primary operational modules of the Watchtowr system:

```mermaid
flowchart TD
    User((User / Guest))
    
    subgraph Watchtowr System Boundary
        UC1[Browse Cross-Category Feeds]
        UC2[Search Titles Across Providers]
        UC3[Filter by Strict Time & Attributes]
        UC4[Inspect Title Details & Similar Media]
        UC5[Manage MyList Statuses]
        UC6[Submit Star Rating & Written Review]
        UC7[Apply Negative Feedback]
        UC8[Customize Recommendation Preferences]
        UC9[Edit Local User Profile]
    end

    User --> UC1
    User --> UC2
    User --> UC3
    User --> UC4
    User --> UC5
    User --> UC6
    User --> UC7
    User --> UC8
    User --> UC9
```

*Figure 3-3: Comprehensive System Use Case Diagram.*

#### 3.4.2 Class Diagram

Figure 3-4 details the object-oriented structure, entity properties, method signatures, and relationships governing Watchtowr's TypeScript contracts:

```mermaid
classDiagram
    class MediaItem {
        +string id
        +string externalId
        +MediaCategory category
        +string title
        +string synopsis
        +string posterUrl
        +boolean posterIsPlaceholder
        +string bannerUrl
        +number releaseYear
        +number externalRating
        +number externalPopularity
        +string[] genres
        +string[] genreTags
        +PresetMood[] moods
        +number runtimeMinutes
        +number episodeCount
        +number gamePlaytimeHours
        +string[] gamePlatforms
        +string seriesStatus
    }

    class FilterState {
        +MediaCategory category
        +string searchQuery
        +string[] genres
        +PresetMood[] moods
        +number minRating
        +number maxRating
        +number maxTimeMinutes
        +number runtimeMinMinutes
        +number runtimeMaxMinutes
        +boolean strictTimeOnly
        +string platform
        +string seriesStatus
        +string sortBy
    }

    class UserPreferences {
        +MediaCategory[] preferredCategories
        +string[] preferredGenres
        +string[] dislikedGenres
        +PresetMood[] preferredMoods
        +number minRating
        +number maxAvailableTimeMinutes
        +number discoveryLevel
    }

    class MyListItem {
        +string mediaId
        +MediaCategory category
        +string title
        +string posterUrl
        +number externalRating
        +MyListStatus status
        +string addedAt
        +string updatedAt
    }

    class UserReview {
        +string id
        +string mediaId
        +MediaCategory category
        +string title
        +number rating
        +string reviewText
        +string[] genres
        +string createdAt
    }

    class UserFeedback {
        +string mediaId
        +MediaCategory category
        +FeedbackType type
        +string[] reasonGenres
        +string createdAt
    }

    class RecommendationEngine {
        +calculateTitleTimeMinutes(item: MediaItem) number
        +filterCatalog(items: MediaItem[], filter: FilterState, feedback: UserFeedback[]) MediaItem[]
        +scoreAndRankRecommendations(items: MediaItem[], prefs: UserPreferences, myList: MyListItem[], reviews: UserReview[], feedback: UserFeedback[]) ScoredMediaItem[]
    }

    MediaItem <|-- ScoredMediaItem
    RecommendationEngine ..> MediaItem : processes
    RecommendationEngine ..> FilterState : evaluates
    RecommendationEngine ..> UserPreferences : utilizes
    RecommendationEngine ..> MyListItem : checks
    RecommendationEngine ..> UserReview : weights
    RecommendationEngine ..> UserFeedback : penalizes
```

*Figure 3-4: Detailed Object-Oriented Domain Class Diagram.*

#### 3.4.3 Sequence Diagram

Figure 3-5 demonstrates the step-by-step dynamic execution flow when a user applies a strict duration and genre filter on the Discover page:

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant DiscoverPage as Discover Page (Client)
    participant CatalogRoute as /api/catalog (Server Action)
    participant CatalogServer as Catalog Server (catalog-server.ts)
    participant ExternalAPI as External Provider (TMDB/AniList/RAWG)
    participant RecEngine as Recommendation Engine

    User->>DiscoverPage: Selects Category "Movies", Genre "Sci-Fi", Max Time "120 mins"
    DiscoverPage->>CatalogRoute: GET /api/catalog?mode=discover&category=movie&genres=Sci-Fi&maxTimeMinutes=120
    CatalogRoute->>CatalogServer: searchCatalog(category, filters, cursor)
    
    loop Server Provider Page Scanning (up to 10 pages)
        CatalogServer->>ExternalAPI: fetchTrendingMovies(page, 24)
        ExternalAPI-->>CatalogServer: Returns Raw Provider JSON
        CatalogServer->>CatalogServer: Normalize into MediaItem[]
        CatalogServer->>RecEngine: filterCatalog(items, filters, feedback)
        RecEngine-->>CatalogServer: Returns matching items
        Note over CatalogServer: Accumulate matches until pageSize=48 or scan limit
    end

    CatalogServer-->>CatalogRoute: Returns { items: MediaItem[], nextCursor, hasMore }
    CatalogRoute-->>DiscoverPage: 200 OK JSON (48 Normalized Titles)
    DiscoverPage-->>User: Displays 8-Column Responsive Grid with Exact Duration Badges
```

*Figure 3-5: System Sequence Diagram: Discovery Search with Strict Filtering.*

#### 3.4.4 Database & Storage Design
The current prototype stores user preferences, MyList entries, ratings, reviews, and feedback in browser `localStorage`. It has no deployed relational database. The following ER diagram is a proposed logical mapping for a possible future server-backed version, not an implemented persistence layer:


```mermaid
erDiagram
    PROFILES ||--o{ USER_PREFERENCES : configures
    PROFILES ||--o{ MY_LIST : saves
    PROFILES ||--o{ USER_REVIEWS : writes
    PROFILES ||--o{ USER_FEEDBACK : signals

    PROFILES {
        uuid id PK
        string username
        string display_name
        string avatar_url
        string bio
        timestamp created_at
    }

    USER_PREFERENCES {
        uuid user_id FK
        string[] preferred_categories
        string[] preferred_genres
        string[] disliked_genres
        string[] preferred_moods
        numeric min_rating
        integer max_available_time_minutes
        numeric discovery_level
    }

    MY_LIST {
        uuid id PK
        uuid user_id FK
        string media_id
        string category
        string title
        string poster_url
        numeric external_rating
        string status
        timestamp updated_at
    }

    USER_REVIEWS {
        uuid id PK
        uuid user_id FK
        string media_id
        string category
        string title
        smallint rating
        string review_text
        string[] genres
        timestamp created_at
    }

    USER_FEEDBACK {
        uuid id PK
        uuid user_id FK
        string media_id
        string category
        string feedback_type
        string[] reason_genres
        timestamp created_at
    }
```

*Figure 3-6: Proposed future data model; the prototype stores records in browser localStorage.*

**Table 3-3: Client-Side and Server Persistence Storage Entities**

| Storage Key / Table | Entity Purpose | Typical Attributes |
| :--- | :--- | :--- |
| `watchtowr_user_session` | Local guest session and identity | `userId`, `username`, `displayName`, `avatarUrl`, `bio` |
| `watchtowr_user_preferences`| Scoring tuning parameters | `preferredGenres`, `dislikedGenres`, `discoveryLevel`, `minRating` |
| `watchtowr_my_list` | Saved media and consumption status | `mediaId`, `category`, `status` (*want_to_try*, *in_progress*, etc.) |
| `watchtowr_user_reviews` | User community critique records | `mediaId`, `rating` (1–5★), `reviewText` ($\le 200\text{ chars}$), `genres` |
| `watchtowr_user_feedback` | Negative recommendation signals | `mediaId`, `type` (*not_interested*, *show_less_like_this*), `reasonGenres` |

#### 3.4.4.1 Recommendation and Filtering Activity Flowchart
To visualize the multi-stage procedural logic executed during catalog filtering and hybrid recommendation calculation, Figure 3-7 models the algorithmic workflow as an Activity Flowchart.

![Figure 3-7: Filtering and recommendation flow](report_images/fig_3_7_activity_flowchart.png)


```mermaid
flowchart TD
    Start([User Initiates Discovery / Filter Action]) --> CheckStrict{Strict Duration Enabled?}
    
    CheckStrict -- Yes --> EvalDuration{Has Valid Duration & Within Range?}
    EvalDuration -- No (Unknown / Out of Range) --> Exclude[Strictly Exclude Item from Results]
    EvalDuration -- Yes --> AddCandidate[Add to Filtered Candidate Pool]
    
    CheckStrict -- No --> AddCandidate
    
    AddCandidate --> CheckFeedback{Item Marked 'Not Interested'?}
    CheckFeedback -- Yes --> Exclude
    CheckFeedback -- No --> ComputeScore[Calculate Hybrid Affinity Score]
    
    ComputeScore --> ScoreFormula["Score = w_g(Genre) + w_t(Tag) + w_m(Media) + w_y(Year) + w_r(Rating) - Penalty"]
    ScoreFormula --> SortRank[Sort Candidates Descending by Total Score]
    SortRank --> RenderUI[Render Cards with Match % and Explainability Reason Chips]
    RenderUI --> End([Display Results to User])
```

*Figure 3-7: Activity Flowchart: Strict Duration Filtering and Hybrid Recommendation.*

#### 3.4.5 User Interface Design
Watchtowr's visual architecture was engineered in strict conformance to modern cinema-grade web application standards. The interface employs a high-density, low-latency design language:
- **Base Canvas:** Pure obsidian `#0B0D11` preventing eye fatigue during prolonged evening browsing.
- **Card Encasements:** Elevated midnight blue `#13161F` with subtle 1px border strokes (`border-zinc-800/70`).
- **Brand Crimson Accent:** Vivid ruby `#BE123C` providing decisive focal hierarchy on primary action buttons, active navigation indicators, and category pills.
- **Star Rating Gold:** Warm amber `#FACC15` rendering fractional ratings with visual distinction.
- **Category Showcase Hero:** Integrated HTML5 looping video backgrounds (`anime-video.mp4`, `games-video.mp4`, `movies-video.mp4`, `tv-video.mp4`) that activate seamlessly upon category pill switching.

The UI includes the homepage shelves, category navigation, search, discovery filters, title details, MyList, and recommendation controls described in this report. Screenshots of these views are not included in this draft.

##### 3.4.5.1 Interface behavior
The homepage uses compact poster cards and category-specific shelves. Discovery exposes filters supported by the selected category. Title details provide list, rating, and review actions, while MyList and profile views summarize browser-local activity.





### 3.5 Development Tools and Technologies
The complete software, hardware, programming language, and API ecosystem utilized in Watchtowr is outlined in Table 3-4:

**Table 3-4: Development Tools, Hardware, and Technology Stack**

| Layer / Resource | Technology / Tool Selected | Technical Justification |
| :--- | :--- | :--- |
| **Frontend Framework** | Next.js 16.4.2 (React 19 App Router) | Server-side rendering, Turbopack bundling, server actions, and route caching. |
| **Programming Language**| TypeScript 5.x | Static type checking for application code and provider contracts. |
| **Styling & Design System**| Tailwind CSS v4 & PostCSS | Utility-first responsive design, GPU-accelerated transitions, custom scrollbars. |
| **Icons & Typography** | Lucide React | High-performance tree-shakeable SVG iconography. |
| **Testing Engine** | TSX (TypeScript Execute) Test Runner | Executes the local recommendation and filtering assertion script. |
| **Runtime Environment** | Node.js v24.20.0 in this diagnostic environment | Runtime used during the current TypeScript and lint checks; deployment runtime is not specified here. |
| **External APIs** | TMDB REST API, AniList GraphQL, RAWG API | Industry-leading coverage for movies, TV series, anime, and video games. |
| **Development Machine** | Windows 11 64-bit, Intel Core i7, 16GB RAM | Fast local build execution, multi-core Turbopack compilation. |

### 3.6 Implementation Strategy
The current recommendation scoring implementation is in [src/lib/recommendation-engine.ts](src/lib/recommendation-engine.ts):

$$Score(item) = \left[ S_{base} + S_{category} + S_{genre} + S_{mood} + S_{rating} + S_{list} + S_{quality} - S_{penalty} \right] \times (1 - D \times 0.4) + \sigma_{jitter}(D)$$

Where:
- $S_{base} = 50.0$ (Neutral baseline score).
- $S_{category} = +10.0$ if $item.category \in preferences.preferredCategories$.
- $S_{genre} = +8.0 \times N_{matching\_genres} - 20.0 \times N_{disliked\_genres}$.
- $S_{mood} = +12.0 \times N_{matching\_moods}$.
- $S_{rating} = +25.0$ if the user rated the title $\ge 4\star$, or $-40.0$ if rated $\le 2\star$.
- $S_{list} = +15.0$ (*Want to Try*), $+8.0$ (*In Progress*), $-10.0$ (*Completed*), $-35.0$ (*Dropped*).
- $S_{penalty} = -15.0 \times N_{penalized\_genres}$ for items matching *Show Less Like This* signals.
- $D \in [0.0, 1.0]$ represents user-selected Discovery Level, where $\sigma_{jitter}(D)$ introduces bounded exploration serendipity without violating hard user filters.

Additionally, strict duration parsing calculates total minutes across different media conventions:
```typescript
export function calculateTitleTimeMinutes(item: MediaItem): number | undefined {
  if (item.category === 'movie') return item.runtimeMinutes;
  if (item.category === 'tv' || item.category === 'anime') return item.runtimeMinutes; // per-episode
  if (item.category === 'game') return item.gamePlaytimeHours ? item.gamePlaytimeHours * 60 : undefined;
  return undefined;
}
```
If an item's calculated time is `undefined` when a strict time limit is active, the item is immediately discarded, mathematically guaranteeing that unverified durations never reach the user's screen.

### 3.7 Testing and Evaluation Approach
A multi-layered testing and evaluation plan is used to assess system integrity:
1. **Automated Unit & Algorithmic Verification:**  
   `test-recommendations.ts` contains 19 assertions in five groups for cold-start ranking, strict time exclusions, genre aliases, negative feedback, and sorting. The supplied terminal image records a historical 19/19 pass. A rerun on 6 November 2026 did not reach the test harness: Node.js 24.20.0 failed during `tsx` startup with `uv_os_get_passwd returned ENOMEM`. Treat the historical result as unverified against the current working tree until the command runs successfully.
2. **Integration & API Gateway Testing:**  
   Pagination and provider behavior are planned verification areas. This report does not include a reproducible integration-test log.
3. **User Acceptance Testing (UAT):**  
   Planned; no participant count, procedure, or results are reported here. Complete and document the study before claiming UAT findings.

The test suite can be executed with `npm run test:recommendations`. Figure 3-13 is the existing terminal capture supplied with this draft; it records a past run and does not establish the current working tree's result.

On 6 November 2026, ESLint completed successfully and `tsc --noEmit` reported no type errors. The recommendation test command could not start in this diagnostic environment due to the Node.js/tsx startup error described above.

> ----------------------------------------------------------------------------------------------------
![Figure 3-13: Historical terminal capture of the recommendation test harness](report_images/fig_3_13_terminal_tests.png)

*Figure 3-13: Supplied historical terminal capture showing 19 assertions reported as passing.*

The supplied historical capture reports a **19/19 pass rate**. The current run could not be reproduced in this environment, so these results should not be presented as a current build result:

**Table 3-5: Automated PRD Verification Test Results**

| Test Suite | Focus Area | Assertions Evaluated | Outcome |
| :--- | :--- | :--- | :--- |
| **Suite 1** | Baseline Ranking & Cold Start | Recommendation generation, positive base score, explainability badges | ✅ 3 / 3 PASS (100%) |
| **Suite 2** | Strict Available Time (FR-007) | 30m limit compliance, 100h game exclusion, unknown duration rejection | ✅ 8 / 8 PASS (100%) |
| **Suite 3** | Category Filtering (FR-005) | Strict category isolation, non-bleed across media domains | ✅ 1 / 1 PASS (100%) |
| **Suite 4** | Negative Feedback (FR-013) | Instant feed exclusion upon "Not Interested" signal trigger | ✅ 1 / 1 PASS (100%) |
| **Suite 5** | Scoring Adaptation & Review Boost | 5★ review boosts, negative review penalty decay, MyList status boosts | ✅ 6 / 6 PASS (100%) |
| **Total** | **Full System Functional Suite** | **Comprehensive PRD Verification Matrix** | ✅ **19 / 19 PASS (100%)** |

### 3.8 Ethical & Legal Considerations
- **Data Privacy & User Agency:** Watchtowr enforces local-first data privacy. User consumption habits, ratings, and browsing histories remain encapsulated within the user's browser sandbox, preventing third-party tracking or unauthorized corporate profiling.
- **Provider Terms & API Compliance:** Ingestion logic strictly conforms to TMDB, AniList, and RAWG developer terms of service. Mandatory source attribution logos and clear disclaimers are prominently displayed in the global footer, confirming that Watchtowr does not claim ownership over external intellectual property.
- **Content Integrity:** The platform does not host, index, or facilitate unauthorized distribution of copyrighted media streams.

### 3.9 Chapter Summary
Chapter 3 presented the methodology, requirements, architecture, and implementation of Watchtowr. It described the normalized media contracts, browser-local data model, and recommendation scoring logic. The supplied historical test capture is included as context; current test execution and user evaluation remain to be completed and documented before final submission.

---

# REFERENCES

1. Bermbach, D., Wittern, E. and Tai, S. (2017) *Cloud Service Benchmarking: Measuring Storage and APIs*. Cham: Springer International Publishing.
2. Burke, R. (2002) ‘Hybrid Recommender Systems: Survey and Experiments’, *User Modeling and User-Adapted Interaction*, 12(4), pp. 331–370.
3. Fernández-Tobías, I., Cantador, I., Kaminskas, M. and Ricci, F. (2012) ‘Cross-domain recommender systems: A survey of the state of the art’, in *Spanish Conference on Information Retrieval (CERI)*, pp. 1–12.
4. Herlocker, J. L., Konstan, J. A. and Riedl, J. (2000) ‘Explaining recommendations: An approach for alternative architectures’, in *Proceedings of the 2000 ACM Conference on Computer Supported Cooperative Work (CSCW)*, pp. 241–250.
5. Ricci, F., Rokach, L. and Shapira, B. (2015) *Recommender Systems Handbook*. 2nd edn. New York: Springer.
6. Schafer, J. B., Frankowski, D., Herlocker, J. and Sen, S. (2007) ‘Collaborative filtering recommender systems’, in *The Adaptive Web*. Berlin, Heidelberg: Springer, pp. 291–324.
7. Sinha, R. and Swearingen, K. (2002) ‘The role of transparency in recommender systems’, in *CHI '02 Extended Abstracts on Human Factors in Computing Systems*, pp. 830–831.
8. Tintarev, N. and Masthoff, J. (2012) ‘Evaluating the effectiveness of explanations for recommender systems’, *User Modeling and User-Adapted Interaction*, 22(4), pp. 399–439.
9. Zhang, Q., Lu, J. and Jin, Y. (2018) ‘Artificial intelligence in recommender systems: A survey on deep learning approaches’, *IEEE Transactions on Knowledge and Data Engineering*, 33(7), pp. 2465–2484.
