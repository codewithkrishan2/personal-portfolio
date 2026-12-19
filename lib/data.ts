/**
 * All page content.
 *
 * Copy changes never require touching layout. Two rules hold throughout:
 * nothing here claims a capability or a deployment that does not exist, and no
 * performance, traffic or business figure appears unless it is documented.
 */

/* ------------------------------------------------------------------ services */

export type Service = {
  title: string
  /** One plain-language line: what this is, for a non-technical reader. */
  plain: string
  /** What it is actually used for — the problem being solved. */
  body: string
  /** Concrete deliverables. Kept to things I have genuinely built. */
  delivers: string[]
  tags: string[]
}

export const services: Service[] = [
  {
    title: 'Backend & Distributed Systems',
    plain: 'The engine room — the part of a product that does the work nobody sees.',
    body: 'I build services that run jobs in the background, pass work between systems, and keep going when something fails. That covers scheduled and queued jobs, step-by-step workflows where each stage depends on the last, and retry handling so a single failed call does not lose the whole run.',
    delivers: [
      'Background job processing and queues',
      'Multi-step workflow execution with dependencies',
      'Retry, failure and recovery handling',
      'Event-based communication between services',
    ],
    tags: ['Node.js', 'Spring Boot', 'BullMQ', 'NATS', 'Kafka'],
  },
  {
    title: 'APIs & Integrations',
    plain: 'The connectors — making your software talk to other software.',
    body: 'I design APIs that other teams can actually build against, and the integration layer that connects a product to the outside tools it depends on. What matters here is handling credentials safely, absorbing changes in a third-party service without a rewrite, and failing in a way that can be diagnosed.',
    delivers: [
      'REST APIs with validation and versioned contracts',
      'Third-party and provider integrations',
      'Webhook delivery and event handling',
      'OpenAPI documentation for consumers',
    ],
    tags: ['REST', 'OpenAPI', 'OAuth 2.0', 'Webhooks'],
  },
  {
    title: 'Full Stack Web Applications',
    plain: 'The whole product — interface, server and database, delivered together.',
    body: 'I build complete applications rather than handing off at the API boundary. Having written both sides, I design the contract between them once instead of negotiating it twice, which is usually the difference between a feature taking days and taking weeks.',
    delivers: [
      'Responsive interfaces in React, Next.js or Angular',
      'Dashboards, admin panels and internal tools',
      'Forms, authentication and role-based views',
      'Front end wired to APIs I have built myself',
    ],
    tags: ['React', 'Next.js', 'Angular', 'TypeScript'],
  },
  {
    title: 'Data, Auth & Cloud',
    plain: 'The foundations — where data lives, who can reach it, and where it runs.',
    body: 'I model the database before reaching for a cache, because most slow queries are a schema or index problem wearing a performance costume. On top of that: controlling who can see and do what, handling login and tokens properly, and deploying to AWS so it runs without someone watching it.',
    delivers: [
      'Database design, indexing and query optimisation',
      'Role and attribute-based access control',
      'Authentication, tokens and multi-factor login',
      'Deployment on AWS with secrets handled properly',
    ],
    tags: ['PostgreSQL', 'Redis', 'RBAC / ABAC', 'AWS'],
  },
]

/* ---------------------------------------------------------------- experience */

export type Role = {
  company: string
  title: string
  location: string
  period: string
  current: boolean
  summary: string
  projects: {
    name: string
    kind: string
    stack: string[]
    /** What the platform does and the problem it exists to solve. */
    what: string
    /** What I personally designed, built or decided. First person, specific. */
    did: string[]
    /**
     * Scope markers. Only figures that are actually documented appear here —
     * no invented traffic, uptime, user counts or business impact.
     */
    scope?: string[]
  }[]
}

export const experience: Role[] = [
  {
    company: 'Asmadiya Technologies',
    title: 'Software Development Engineer',
    location: 'Pune, India',
    period: 'Sep 2024 — Present',
    current: true,
    summary:
      'Backend and full stack engineering across four production platforms: workflow automation, B2B distribution, FinTech and internal enterprise tooling. Java and Spring Boot on some, Node.js on others, with AWS throughout.',
    projects: [
      {
        name: 'AI Workflow Automation Platform',
        kind: 'Enterprise workflow automation',
        stack: ['Node.js', 'Express.js', 'PostgreSQL', 'BullMQ', 'NATS', 'Redis', 'AWS'],
        what: 'Lets a business wire its own applications, databases and AI tools into automated workflows — one step triggers the next, without anyone doing it by hand.',
        did: [
          'Architected the workflow execution engine as a DAG on BullMQ workers: it resolves which steps depend on which, builds each step\u2019s payload from earlier results, runs tools asynchronously, and retries at the engine level rather than leaving a half-finished run.',
          'Implemented NATS-based events and webhook log streaming, so execution status is observable live instead of only after a run finishes.',
          'Designed the RBAC and ABAC authorization model, combining module-level roles with resource-level permissions.',
          'Built a reusable integration framework so adding a tool is configuration rather than new code, with credentials resolved at runtime from AWS Secrets Manager and Azure Key Vault instead of stored per integration.',
        ],
        scope: ['200+ tool integrations supported', 'DAG engine with engine-level retries'],
      },
      {
        name: 'Enterprise Dealer & Distribution Platform',
        kind: 'B2B / e-commerce',
        stack: ['Node.js', 'Express.js', 'PostgreSQL', 'AWS'],
        what: 'Runs a distribution network end to end — onboarding dealers and field staff, then taking an order from placement through warehouse allocation to fulfilment.',
        did: [
          'Developed onboarding for dealers, farmers and employees across a hierarchical organization structure, including multi-level approval and KYC stages.',
          'Implemented organization-level access control across territory, regional, zonal and field-management roles, so each role sees only its own slice of the hierarchy.',
          'Delivered the complete order lifecycle: creation, approval, warehouse selection, inventory validation, fulfilment and completion.',
          'Built the supporting inventory, CMS/back-office and real-time field-agent location APIs.',
        ],
        scope: ['Four-tier role hierarchy', 'Full order lifecycle, placement to fulfilment'],
      },
      {
        name: 'FinTech API Marketplace',
        kind: 'FinTech platform',
        stack: ['Node.js', 'Express.js', 'AWS Lambda', 'API Gateway', 'S3', 'Redis'],
        what: 'A marketplace where providers publish APIs and customers subscribe to them, with usage metered and billed automatically at the end of each month.',
        did: [
          'Developed API onboarding, API group management, subscription and consumption flows.',
          'Implemented Lambda-based deployment of onboarded APIs through AWS API Gateway, generating proxy access per purchased API group so a customer\u2019s key only reaches what they bought.',
          'Built usage tracking and monthly accumulation to support postpaid billing — the counting has to be exact, because it is what the invoice is based on.',
          'Integrated downstream applications for data exchange and added Redis caching for frequently read marketplace data.',
        ],
        scope: ['Metered usage feeding postpaid billing', 'Per-subscription proxy access'],
      },
      {
        name: 'CUG / CMS Internal Application',
        kind: 'Enterprise internal tooling',
        stack: ['Java', 'Spring Boot', 'MySQL', 'JPA'],
        what: 'Internal enterprise tooling where staff sign in with their existing company credentials rather than yet another separate account.',
        did: [
          'Integrated Active Directory for enterprise authentication and user management, so accounts stay centrally governed.',
          'Implemented OTP-based multi-factor authentication on top of it.',
          'Built soft-deletion across the data model, keeping records auditable and recoverable instead of destroying them.',
        ],
      },
    ],
  },
]

export const education = {
  school: 'Kamla Nehru Institute of Technology',
  degree: 'Master of Computer Applications (MCA)',
  detail: 'CGPA 8.08 / 10.0',
  location: 'Sultanpur, India',
  year: '2023',
}

/* ------------------------------------------------------------------ projects */

/**
 * Project status. Deliberately precise — nothing here claims a deployment that
 * does not exist.
 *
 *   In Progress      — actively being built, not deployed
 *   Delivered        — shipped as professional work, no public URL
 *   Source available — code is public, not hosted anywhere
 *   Offline          — was live, currently not reachable
 */
export type ProjectStatus = 'In Progress' | 'Delivered' | 'Source available' | 'Offline'

export type Project = {
  slug: string
  title: string
  status: ProjectStatus
  /** One understandable sentence. Shown on the card. */
  tagline: string
  /** The problem the project exists to solve. */
  problem: string
  /** Key features, phrased as capabilities rather than tasks. */
  features: string[]
  /** What I personally contributed. */
  contribution: string
  stack: string[]
  /**
   * Imagery. `screenshot` is a genuine capture of the running application;
   * `abstract` renders a clean generated panel instead. No stock photography,
   * and nothing that could be mistaken for a screenshot of software that does
   * not exist.
   */
  visual:
    | { kind: 'screenshot'; image: string; imageAlt: string }
    | { kind: 'abstract'; motif: string }
  links: { label: string; href: string; type: 'repo' | 'demo' }[]
  /** Case study content for /work/<slug>. */
  detail: {
    /** Meta description. Keep under ~155 characters. */
    summary: string
    overview: string
    role: string
    architecture: string[]
    decisions: { title: string; body: string }[]
    challenges: { title: string; body: string }[]
  }
}

export const projects: Project[] = [
  {
    slug: 'code-review-platform',
    title: 'Code Review Platform',
    status: 'In Progress',
    tagline:
      'A code review tool that connects to your GitHub or Bitbucket repositories and manages reviews in one place.',
    problem:
      'Review tooling is usually tied to whichever platform hosts your code. Teams on more than one provider end up with split workflows and no single view of what is under review.',
    features: [
      'Connect repositories from GitHub or Bitbucket through one interface',
      'Repository management and provider connection flows',
      'Review orchestration — running a review and tracking it to completion',
      'Review result management and visualisation',
      'Adapter-based provider architecture, so a new platform is a new adapter',
    ],
    contribution:
      'Building it end to end: the Java and Spring Boot backend, the provider-agnostic SCM layer, and the React frontend against my own REST APIs.',
    stack: ['React', 'Java', 'Spring Boot', 'PostgreSQL', 'OAuth 2.0'],
    visual: { kind: 'abstract', motif: 'review' },
    links: [
      {
        label: 'Backend repository',
        href: 'https://github.com/codewithkrishan2/application-services',
        type: 'repo',
      },
      { label: 'Frontend repository', href: 'https://github.com/codewithkrishan2/frontend', type: 'repo' },
    ],
    detail: {
      summary:
        'A full stack code review platform in React and Spring Boot, with a provider-agnostic SCM layer covering GitHub and Bitbucket.',
      overview:
        'A code review platform that sits above the hosting provider rather than inside it. It connects to repositories on GitHub or Bitbucket, manages them in one place, runs review workflows and keeps the results together. It is in active development and is not deployed.',
      role:
        'Sole developer. I am designing and building the Spring Boot backend, the SCM integration layer and the React frontend, including the REST contracts between them.',
      architecture: [
        'Java and Spring Boot backend exposing REST APIs, with PostgreSQL for persistence.',
        'A provider abstraction layer where GitHub and Bitbucket are adapters behind one normalized interface, rather than branching on provider throughout the code.',
        'Provider-specific settings stored as JSONB, so supporting a second provider needed no schema migration.',
        'React frontend covering authentication, provider connection, repository management, review execution and result visualisation.',
      ],
      decisions: [
        {
          title: 'Adapters instead of provider branching',
          body: 'Integrating one SCM is straightforward; the second is where the design is tested. Branching on provider makes every new feature a question of which provider supports it. Instead each provider is an adapter behind one interface, with capabilities declared as flags rather than discovered through failure, and webhook payloads normalised into a common event shape at the edge.',
        },
        {
          title: 'JSONB for provider configuration',
          body: 'Provider settings differ enough that a column per provider would mean a migration for every addition. Storing configuration as JSONB keeps the schema stable while still allowing provider-specific fields.',
        },
        {
          title: 'Modelling credential readiness explicitly',
          body: 'Rather than attempting an operation and interpreting the failure, the system tracks whether credentials are usable. The interface can then say a repository needs reconnecting, instead of surfacing a generic error from three layers down.',
        },
      ],
      challenges: [
        {
          title: 'OAuth token lifecycle',
          body: 'The initial handshake is the easy part. The real work is refreshing tokens before expiry, surviving a revoked grant without wedging the account, and keeping that logic in one place rather than spread across every call site.',
        },
        {
          title: 'Consistent error contracts',
          body: 'REST endpoints carry validation, authorization and centralised exception handling so the frontend receives predictable error shapes. Without that, every screen ends up writing its own interpretation of whatever the backend threw.',
        },
      ],
    },
  },
  {
    slug: 'fintech-api-marketplace',
    title: 'FinTech API Marketplace',
    status: 'Delivered',
    tagline:
      'A marketplace where providers publish APIs and customers subscribe, with usage metered and billed monthly.',
    problem:
      'Selling access to an API means solving everything around it: onboarding the API, controlling who can call it, counting calls accurately, and turning those counts into an invoice.',
    features: [
      'API onboarding and API group management',
      'Subscription management for purchased API groups',
      'Usage tracking and hit counting per subscription',
      'Postpaid billing workflows from accumulated monthly usage',
      'AWS Lambda deployment fronted by API Gateway',
      'Redis caching for frequently read marketplace data',
    ],
    contribution:
      'Developed the Node.js and Express backend: onboarding, subscriptions, the metering that billing depends on, and the Lambda plus API Gateway deployment path.',
    stack: ['Node.js', 'Express.js', 'AWS Lambda', 'API Gateway', 'S3', 'Redis'],
    visual: { kind: 'abstract', motif: 'marketplace' },
    links: [],
    detail: {
      summary:
        'A FinTech API marketplace built with Node.js and AWS Lambda: API onboarding, subscriptions, usage metering and postpaid billing.',
      overview:
        'Professional work at Asmadiya Technologies. The platform lets providers publish APIs and customers subscribe to them. Onboarded APIs are deployed as Lambdas behind AWS API Gateway, each subscription gets proxy access scoped to what was purchased, and consumption is metered to drive monthly postpaid billing. The client is not named and there is no public URL.',
      role:
        'Backend developer on the marketplace services: API onboarding, API group management, consumption tracking, billing workflows and the deployment pipeline for onboarded APIs.',
      architecture: [
        'Node.js and Express services for onboarding, API group management, subscriptions and consumption.',
        'Onboarded APIs deployed as AWS Lambda functions exposed through API Gateway.',
        'Proxy access generated per purchased API group, so a customer key reaches only the APIs in its subscription.',
        'Usage accumulated per billing period to support postpaid invoicing, with Redis caching for hot marketplace reads.',
      ],
      decisions: [
        {
          title: 'Proxy access scoped to the subscription',
          body: 'Access is granted per purchased API group rather than per customer account. Entitlement is then a property of the subscription, so revoking or changing a subscription does not require unpicking permissions elsewhere.',
        },
        {
          title: 'Metering treated as billing data, not telemetry',
          body: 'Usage counts are what the invoice is based on, so they cannot be approximate or best-effort the way analytics can. Consumption tracking and monthly accumulation were built as a first-class path rather than derived from logs after the fact.',
        },
        {
          title: 'Caching only the genuinely hot reads',
          body: 'Redis sits in front of frequently read marketplace data — catalogue-style reads that are stable between writes. Metering deliberately does not go through it.',
        },
      ],
      challenges: [
        {
          title: 'Deploying someone else\u2019s API safely',
          body: 'Onboarding means taking a third party\u2019s API definition and standing it up as a Lambda behind API Gateway, without letting one onboarded API affect another or reach beyond its own scope.',
        },
        {
          title: 'Usage that has to reconcile',
          body: 'A dropped or double-counted call becomes a billing dispute. The counting path had to be deliberate about where increments happen relative to the actual downstream call.',
        },
      ],
    },
  },
  {
    slug: 'blog-api',
    title: 'Blog API',
    status: 'Source available',
    tagline:
      'A blogging backend built to get the data layer right — relationships, transactions, pagination and caching.',
    problem:
      'A CRUD API is easy to make work and easy to get wrong underneath. This one exists to practise the parts that are expensive to retrofit: schema design, transaction boundaries and query cost at size.',
    features: [
      'Full CRUD for posts, categories and comments',
      'Layered controller, service, repository and entity architecture',
      'JPA and Hibernate mapping with entity relationships and transactions',
      'Pagination on list endpoints, with indexing and query optimisation',
      'Redis caching on hot reads',
      'Validation and centralised exception handling for consistent error shapes',
    ],
    contribution:
      'Built entirely by me: the layered Spring Boot architecture, the JPA data model, and the indexing and caching work on top of it.',
    stack: ['Java', 'Spring Boot', 'MySQL', 'Redis', 'JPA / Hibernate', 'Maven'],
    visual: { kind: 'abstract', motif: 'api' },
    links: [
      { label: 'Source repository', href: 'https://github.com/codewithkrishan2/blog', type: 'repo' },
    ],
    detail: {
      summary:
        'A Spring Boot blogging API focused on the data layer: JPA relationships, transactions, pagination, indexing and Redis caching.',
      overview:
        'A RESTful blogging backend in Java and Spring Boot. The feature set is intentionally ordinary — posts, categories, comments — because the point was the layer underneath: how entities relate, where transactions begin and end, and what a list endpoint costs once the table is no longer small. The code is public; it is not deployed anywhere.',
      role:
        'Sole developer. Designed the layered architecture and the data model, and did the indexing, query optimisation and caching work.',
      architecture: [
        'Controller, service, repository and entity layers kept genuinely separate, with the service layer owning the transaction boundary.',
        'Spring Data JPA over MySQL, with entity relationships mapped explicitly rather than left to defaults.',
        'Pagination on every list endpoint, backed by indexes chosen against the queries that actually run.',
        'Redis caching for hot, stable reads, added after the database-level work rather than instead of it.',
      ],
      decisions: [
        {
          title: 'Pagination before anything else',
          body: 'An unbounded list endpoint is a time bomb: fine in development, a problem the first time the table is large. Pagination went in first, which also forced the indexes to be chosen deliberately.',
        },
        {
          title: 'Caching last, on purpose',
          body: 'Caching is an easy way to hide an inefficient query rather than fix it. Indexing and query optimisation came first; Redis was then added only where reads were genuinely hot and genuinely stable.',
        },
        {
          title: 'Centralised exception handling',
          body: 'Validation and one exception-handling layer mean clients get predictable error shapes instead of whatever Hibernate happened to raise. Less visible than a feature, and more useful than most.',
        },
      ],
      challenges: [
        {
          title: 'Entity relationships and fetch strategy',
          body: 'Getting JPA relationships right is mostly about fetch strategy — the difference between one query and N of them is a mapping decision, not a tuning flag applied afterwards.',
        },
        {
          title: 'Transaction boundaries',
          body: 'Keeping transactions in the service layer, rather than letting them leak into controllers or repositories, is what makes behaviour predictable when an operation touches several entities.',
        },
      ],
    },
  },
  {
    slug: 'yasgifts',
    title: 'Yasgifts.me — Gift Marketplace',
    status: 'Offline',
    tagline:
      'A personalised gifting marketplace connecting customers with vendors, where I led backend development.',
    problem:
      'A marketplace looks like one storefront but behaves like three products: a customer catalogue, a vendor console, and the order pipeline joining them — each with different access rules.',
    features: [
      'Vendor onboarding and vendor management',
      'Product listings and catalogue for personalised gifts',
      'Customer purchase workflows',
      'Order processing across the full purchase lifecycle',
      'REST APIs built with Django REST Framework',
      'Deployed and operated on AWS',
    ],
    contribution:
      'Led backend development: the REST APIs for vendors, products, customers and orders, plus deployment and operation on AWS.',
    stack: ['Python', 'Django REST Framework', 'React', 'AWS'],
    visual: {
      kind: 'screenshot',
      image: '/img/projects/giftstore.webp',
      imageAlt: 'The Yasgifts storefront, showing personalised gift listings',
    },
    links: [],
    detail: {
      summary:
        'Backend lead on a personalised gift marketplace supporting 1000+ vendors, built with Django REST Framework and deployed on AWS.',
      overview:
        'A live personalised gifting marketplace connecting customers with vendors, supporting over a thousand vendors. I led backend development across vendor, product and order workflows. The marketplace is currently offline, so there is no demo to link.',
      role:
        'Backend lead. Designed and built the REST APIs for vendor onboarding, product listings, customer workflows and order processing, and deployed and managed the application components on AWS.',
      architecture: [
        'Django REST Framework APIs covering vendors, products, customers and orders.',
        'One shared domain model across the customer catalogue, the vendor console and the order pipeline, rather than each carrying its own notion of a product or an order.',
        'Order-processing workflows spanning the full purchase lifecycle, connecting customers, products, vendors and backend services.',
        'Application components deployed and operated on AWS.',
      ],
      decisions: [
        {
          title: 'One domain model across three surfaces',
          body: 'The customer catalogue, vendor console and order pipeline each have different access rules but describe the same entities. Keeping one model meant access control was layered on top rather than duplicated three times with three chances to drift.',
        },
        {
          title: 'Intermediate order states are real states',
          body: 'Paid but not yet accepted by a vendor, or partially fulfilled across vendors, are normal situations in a marketplace. Modelling them explicitly is what stops them being treated as errors.',
        },
        {
          title: 'Resisting per-vendor special cases',
          body: 'With a vendor count in the thousands, scaling was mostly about keeping the lifecycle uniform. Every per-vendor exception is a branch that has to be maintained for as long as the vendor exists.',
        },
      ],
      challenges: [
        {
          title: 'Multi-vendor fulfilment',
          body: 'A single customer order can span several vendors, each accepting and fulfilling independently. The order has to remain coherent while its parts move at different speeds.',
        },
        {
          title: 'Running what I built',
          body: 'Deploying and operating the components on AWS changed how I built them. It is a quick way to learn which log lines you actually need when something is wrong.',
        },
      ],
    },
  },
  {
    slug: 'contact-manager',
    title: 'Contact Manager',
    status: 'Source available',
    tagline: 'A server-rendered contact manager with authentication and per-user data isolation.',
    problem:
      'An early project, and a useful reminder of how little a CRUD application needs when the server owns the state.',
    features: [
      'Full CRUD for contacts, with search',
      'Session-based authentication',
      'Per-user data isolation enforced in the query layer',
      'Image upload for contact photos',
      'Server-rendered views with Thymeleaf',
    ],
    contribution: 'Built entirely by me, in Spring MVC with Thymeleaf templates over MySQL.',
    stack: ['Java', 'Spring Boot', 'Spring MVC', 'Thymeleaf', 'MySQL'],
    visual: { kind: 'abstract', motif: 'contacts' },
    links: [
      {
        label: 'Source repository',
        href: 'https://github.com/codewithkrishan2/contact-manager',
        type: 'repo',
      },
    ],
    detail: {
      summary:
        'A server-rendered contact manager in Spring MVC and Thymeleaf, with session authentication and per-user data isolation.',
      overview:
        'An earlier project, predating my React work and server-rendered throughout. Full CRUD, search, authentication and image upload with no client-side state management, because the server holds the state. The code is public; it is not deployed.',
      role: 'Sole developer.',
      architecture: [
        'Spring MVC controllers rendering Thymeleaf templates, backed by MySQL.',
        'Session-based authentication.',
        'Per-user isolation applied in the query layer rather than at render time.',
      ],
      decisions: [
        {
          title: 'Isolation belongs in the query, not the view',
          body: 'Filtering by the current user when rendering is one forgotten clause away from showing someone else\u2019s contacts. Scoping at the query layer makes the safe path the default one.',
        },
      ],
      challenges: [
        {
          title: 'How little it actually needed',
          body: 'Revisiting it, the thing worth keeping is the restraint: no client state management, no API layer, no build pipeline for the frontend. For this problem, server rendering was simply the right size.',
        },
      ],
    },
  },
]

/* -------------------------------------------------------------------- skills */

export type Skill = {
  name: string
  /** Primary technologies get slightly more visual weight. */
  primary?: boolean
}

export type SkillGroup = {
  name: string
  /** One line on how this group is actually used. */
  note: string
  items: Skill[]
}

/**
 * Grouped by what each technology is for, rather than as one flat wall of
 * logos. Two tiers only: primary for the stack I work in day to day, and the
 * rest for genuine working familiarity. No percentages or progress bars —
 * they invent precision that does not exist.
 */
export const skillGroups: SkillGroup[] = [
  {
    name: 'Programming Languages',
    note: 'Java and JavaScript/TypeScript daily; Python and SQL as the work requires.',
    items: [
      { name: 'Java', primary: true },
      { name: 'JavaScript', primary: true },
      { name: 'TypeScript', primary: true },
      { name: 'SQL', primary: true },
      { name: 'Python' },
    ],
  },
  {
    name: 'Backend Development',
    note: 'Both ecosystems in production — Spring Boot on some platforms, Node.js on others.',
    items: [
      { name: 'Spring Boot', primary: true },
      { name: 'Node.js', primary: true },
      { name: 'Express.js', primary: true },
      { name: 'REST APIs', primary: true },
      { name: 'Spring MVC' },
      { name: 'Spring Security' },
      { name: 'Spring Data JPA' },
      { name: 'Hibernate' },
    ],
  },
  {
    name: 'Frontend Development',
    note: 'React most often, Angular on client work, Next.js for static and server-rendered sites.',
    items: [
      { name: 'React', primary: true },
      { name: 'Next.js', primary: true },
      { name: 'Angular' },
      { name: 'HTML5' },
      { name: 'CSS3' },
      { name: 'Tailwind CSS' },
      { name: 'Material UI' },
      { name: 'Bootstrap' },
    ],
  },
  {
    name: 'Databases & Caching',
    note: 'Schema and index work first; caching added where it earns its place.',
    items: [
      { name: 'PostgreSQL', primary: true },
      { name: 'MySQL', primary: true },
      { name: 'Redis', primary: true },
      { name: 'Data modelling' },
      { name: 'Indexing' },
      { name: 'Query optimisation' },
      { name: 'Transactions' },
    ],
  },
  {
    name: 'Messaging & Distributed Systems',
    note: 'Queues, events and async processing — the backbone of the workflow platform.',
    items: [
      { name: 'BullMQ', primary: true },
      { name: 'NATS', primary: true },
      { name: 'Event-Driven Architecture', primary: true },
      { name: 'Microservices' },
      { name: 'Apache Kafka' },
      { name: 'RabbitMQ' },
      { name: 'AWS SQS' },
      { name: 'WebSockets' },
    ],
  },
  {
    name: 'Cloud & Infrastructure',
    note: 'Serverless APIs, managed data stores, and secrets kept out of the codebase.',
    items: [
      { name: 'AWS Lambda', primary: true },
      { name: 'API Gateway', primary: true },
      { name: 'Docker', primary: true },
      { name: 'S3' },
      { name: 'EC2' },
      { name: 'RDS' },
      { name: 'Secrets Manager' },
      { name: 'CloudWatch' },
      { name: 'Azure Key Vault' },
    ],
  },
  {
    name: 'Security & Authentication',
    note: 'Access control and login flows, including enterprise directory integration.',
    items: [
      { name: 'OAuth 2.0', primary: true },
      { name: 'JWT', primary: true },
      { name: 'RBAC', primary: true },
      { name: 'ABAC', primary: true },
      { name: 'API Keys' },
      { name: 'Access / Refresh Tokens' },
      { name: 'OTP-based MFA' },
      { name: 'Active Directory' },
    ],
  },
  {
    name: 'Tools & Development',
    note: 'Day-to-day build, documentation and delivery tooling.',
    items: [
      { name: 'Git', primary: true },
      { name: 'GitHub Actions', primary: true },
      { name: 'Swagger / OpenAPI', primary: true },
      { name: 'GitHub' },
      { name: 'Maven' },
      { name: 'Postman' },
      { name: 'CI/CD' },
      { name: 'IntelliJ IDEA' },
      { name: 'Eclipse' },
    ],
  },
]
