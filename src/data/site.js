// 数据源：映射自 site-spec.json (V2.0) 的 section 静态内容
// 站点身份
export const site = {
  name: '梁家睿',
  role: 'AI × IoT 探索者 / 准大一学生',
}

// Hero 主视觉 —— 克制档案/期刊系，成长过程 > 结果炫耀
export const hero = {
  name: '梁家睿',
  // 身份定位：明确但不夸大；不编造经历/奖项/技能水平
  identity: 'AI × IoT 探索者 / 准大一学生',
  // 主标题：真实成长轨迹，克制可信，不使用"精通/专家/资深"等词
  headline: '从兴趣探索，到 AI × IoT 的工程实践',
  // 开篇价值主张：如何从兴趣出发，逐步学习，通过实践持续成长
  valueProposition:
    '我如何从对 AI 的兴趣出发，逐步学习大模型与物联网，并透过一个个实践项目持续成长。',
  // 一句话副题（服务"评委 3 秒理解"）
  subtitle: '一个记录真实学习与成长轨迹的 AI × IoT 档案',
  cta: [
    {
      rank: 1,
      text: '查看我的成长轨迹',
      target: '#journey',
      role: '认识优先',
      primary: true,
    },
    {
      rank: 2,
      text: '体验 AI 探索台',
      target: '#ai-desk',
      role: '探索其次',
      primary: false,
    },
  ],
  // 头像：Hero 用真人照（非机器人脸）。src 置 null 时渲染克制约占位卡
  avatar: {
    src: '/hero-960.webp?v=2',
    srcSet: '/hero-480.webp?v=2 480w, /hero-960.webp?v=2 960w',
    blurSrc: '/hero-blur-960.webp',
    blurSrcSet: '/hero-blur-480.webp 480w, /hero-blur-960.webp 960w',
    sizes: '(max-width: 768px) 90vw, 500px',
    alt: '梁家睿头像',
  },
}

// Journey 成长轨迹 —— 映射 site-spec.json V2.0 section id: journey
// 成长故事模块（非简历时间线）：兴趣萌芽 → AI探索 → 能力积累 → 实践尝试 → 未来方向
export const journey = {
  title: '成长轨迹',
  eyebrow: '成长故事',
  subtitle: '从兴趣出发，逐步学习，透过实践持续生长的过程',
  chapters: [
    {
      chapter: '01',
      title: '代码启蒙',
      description: '从代码与计算机世界开始，逐渐产生对 AI 技术的兴趣。',
      keywords: ['探索'],
    },
    {
      chapter: '02',
      title: 'AI 探索',
      description: '学习 Prompt Engineering、大模型应用、AIGC 设计与智能体技术。',
      keywords: ['学习', '尝试'],
    },
    {
      chapter: '03',
      title: '能力积累',
      description: '完成多个 AI 领域技能认证，持续扩展应用能力。',
      keywords: ['逐步构建', '熟悉'],
    },
    {
      chapter: '04',
      title: '实践尝试',
      description: '基于 Python 开发双人对战坦克游戏（AI 辅助编程），探索游戏逻辑、碰撞检测与算法设计。',
      keywords: ['尝试', '实践'],
    },
    {
      chapter: '05',
      title: '未来连接',
      description: '以人工智能与物联网融合为方向，探索智能系统的发展可能。',
      keywords: ['未来方向'],
    },
  ],
}

// Capability 能力地图 —— 映射 site-spec.json V2.0 section id: capability
// 能力形成过程 > 技能炫耀；成长方向 > 技术数量；学习路径式（非技能评分墙）
export const capability = {
  title: '能力地图',
  eyebrow: '能力形成中',
  subtitle: '正在探索与积累的方向，而非静态技能清单',
  presentation: '学习路径式：探索 → 实践 → 应用',
  path: [
    {
      stage: '探索',
      label: '方向',
      items: ['大语言模型应用', 'Prompt Engineering', 'RAG 知识库', 'AI Agent 探索', 'AIGC 应用'],
    },
    {
      stage: '实践',
      label: '开发',
      items: ['Python', 'HTML + CSS', 'JavaScript', 'React / Vite', 'Git 版本控制'],
    },
    {
      stage: '应用',
      label: 'AI × IoT',
      items: ['智能设备连接', 'AI 与硬件结合（探索方向）', '自动化与智能系统实践'],
    },
  ],
}

// Works 项目档案 —— 映射 site-spec.json V2.0 section id: works
// 回答"如何把学习和探索转化为真实实践"：项目成果 + 成长过程（非技术展示墙）
export const works = {
  title: '实践项目',
  eyebrow: '从想法到落地',
  subtitle: '从学习与探索，转化成的真实实践',
  projects: [
    {
      id: 'project-01',
      archivedTag: 'PROJECT 01',
      featured: true,
      statusLabel: '双人对战游戏开发',
      name: '双人坦克对战',
      subtitle: '双人对战的坦克小游戏（AI 辅助编程实现）',
      oneLiner: '把对游戏开发的兴趣，落地为一个可运行的双人对战坦克小游戏。',
      // 探索的问题：为什么做
      problem:
        '第一次动手把游戏想法变成现实——用 Python 实现双人操控、地图与碰撞，理解游戏逻辑与实时交互。',
      // 实践过程：如何尝试解决
      process:
        '使用 Python + AI 辅助编程逐步搭建：先实现双人角色控制与地图，再实现碰撞检测与对战逻辑，反复调试与迭代。',
      // 项目收获：获得什么成长
      outcome:
        '第一次尝试把一个游戏想法从设计推进到实际实现，并在碰撞检测、对战逻辑与迭代调试中积累初步经验。',
      tags: ['Python', 'Pygame', '双人对战', '游戏逻辑', '碰撞检测', '状态机'],
      images: [
        {
          src: '/works/ai-tank-battle/01-main-menu-1000.webp',
          srcSet: '/works/ai-tank-battle/01-main-menu-640.webp 640w, /works/ai-tank-battle/01-main-menu-1000.webp 1000w',
          sizes: '(max-width: 768px) 100vw, 460px',
          alt: '坦克大战主菜单',
          caption: '主菜单',
        },
        {
          src: '/works/ai-tank-battle/02-mode-select-1000.webp',
          srcSet: '/works/ai-tank-battle/02-mode-select-640.webp 640w, /works/ai-tank-battle/02-mode-select-1000.webp 1000w',
          sizes: '(max-width: 768px) 100vw, 460px',
          alt: '双人模式选择',
          caption: '模式选择',
        },
        {
          src: '/works/ai-tank-battle/03-map-select-1000.webp',
          srcSet: '/works/ai-tank-battle/03-map-select-640.webp 640w, /works/ai-tank-battle/03-map-select-1000.webp 1000w',
          sizes: '(max-width: 768px) 100vw, 460px',
          alt: '地图选择界面',
          caption: '地图选择',
        },
        {
          src: '/works/ai-tank-battle/04-gameplay-1000.webp',
          srcSet: '/works/ai-tank-battle/04-gameplay-640.webp 640w, /works/ai-tank-battle/04-gameplay-1000.webp 1000w',
          sizes: '(max-width: 768px) 100vw, 460px',
          alt: '双人对战实机画面',
          caption: '实机对战',
        },
      ],
    },
    {
      id: 'project-02',
      archivedTag: 'PROJECT 02',
      featured: false,
      statusLabel: '探索实践档案',
      name: 'AI Learning Lab',
      subtitle: 'AI 应用探索与工程实践记录',
      oneLiner: '一条持续记录 AI 工具与大模型应用学习的探索档案。',
      problem:
        '随着 AI 工具快速发展，希望通过实际使用和实践探索，理解大模型、AI Agent 以及 AI 辅助开发在真实场景中的应用方式。',
      process:
        '从日常使用 AI 工具开始，逐步探索 Prompt Engineering、AI Agent 工作方式，并进一步将 AI 应用于软件开发和个人 Portfolio 工程实践，通过持续讨论、开发和迭代形成自己的 AI 应用认知。',
      outcome:
        '建立了从 AI 工具使用、应用探索到工程实践的学习路径，也理解了 AI 在未来软件开发和智能应用中的协作价值。',
      experiments: [
        {
          title: 'Prompt Engineering 探索',
          focus: 'AI沟通与提示设计',
          summary:
            '通过使用 GPT、Gemini、通义千问等 AI 工具，在实际交流中学习提示设计方法，并逐步理解 Prompt Engineering 的基本原则。',
        },
        {
          title: 'AI 辅助开发实践',
          focus: 'AI参与软件工程流程',
          summary:
            '在坦克大战开发过程中，与 AI 共同进行需求讨论、功能规划、代码实现、Build 验证和问题优化，探索 AI 在真实开发流程中的辅助价值。',
        },
        {
          title: 'AI Agent 应用探索',
          focus: '任务型 AI 应用理解',
          summary:
            '通过学习 AI Agent 概念、体验相关能力，并尝试简单工作流程，理解 AI 从信息生成向任务执行发展的方向。',
        },
        {
          title: 'AI 协作开发个人 Portfolio 实践',
          focus: '人与 AI 协作完成工程项目',
          summary:
            '通过与 AI 持续沟通，从个人网站定位、结构规划、开发实施到测试验证和迭代优化，探索 AI 作为软件工程协作伙伴的实际作用。',
        },
      ],
      tags: ['LLM', 'Prompt', 'AIGC', 'Agent'],
      image: '/ai-lab-placeholder.svg',
      imageAlt: 'AI Learning Lab 探索记录（占位图，后续替换为真实截图）',
      // AI Learning Lab 探索记录轮播：35 张真实截图（19 numbered + 16 续，交错叙事序）
      // 对应 public/ai-lab/01.webp … 35.webp；由 ImageCarousel 组件承载；占位图 image 保留作兜底
      gallery: [
        { src: '/ai-lab/01.webp', thumb: '/ai-lab/thumb/01.webp' }, { src: '/ai-lab/02.webp', thumb: '/ai-lab/thumb/02.webp' }, { src: '/ai-lab/03.webp', thumb: '/ai-lab/thumb/03.webp' }, { src: '/ai-lab/04.webp', thumb: '/ai-lab/thumb/04.webp' }, { src: '/ai-lab/05.webp', thumb: '/ai-lab/thumb/05.webp' },
        { src: '/ai-lab/06.webp', thumb: '/ai-lab/thumb/06.webp' }, { src: '/ai-lab/07.webp', thumb: '/ai-lab/thumb/07.webp' }, { src: '/ai-lab/08.webp', thumb: '/ai-lab/thumb/08.webp' }, { src: '/ai-lab/09.webp', thumb: '/ai-lab/thumb/09.webp' }, { src: '/ai-lab/10.webp', thumb: '/ai-lab/thumb/10.webp' },
        { src: '/ai-lab/11.webp', thumb: '/ai-lab/thumb/11.webp' }, { src: '/ai-lab/12.webp', thumb: '/ai-lab/thumb/12.webp' }, { src: '/ai-lab/13.webp', thumb: '/ai-lab/thumb/13.webp' }, { src: '/ai-lab/14.webp', thumb: '/ai-lab/thumb/14.webp' }, { src: '/ai-lab/15.webp', thumb: '/ai-lab/thumb/15.webp' },
        { src: '/ai-lab/16.webp', thumb: '/ai-lab/thumb/16.webp' }, { src: '/ai-lab/17.webp', thumb: '/ai-lab/thumb/17.webp' }, { src: '/ai-lab/18.webp', thumb: '/ai-lab/thumb/18.webp' }, { src: '/ai-lab/19.webp', thumb: '/ai-lab/thumb/19.webp' }, { src: '/ai-lab/20.webp', thumb: '/ai-lab/thumb/20.webp' },
        { src: '/ai-lab/21.webp', thumb: '/ai-lab/thumb/21.webp' }, { src: '/ai-lab/22.webp', thumb: '/ai-lab/thumb/22.webp' }, { src: '/ai-lab/23.webp', thumb: '/ai-lab/thumb/23.webp' }, { src: '/ai-lab/24.webp', thumb: '/ai-lab/thumb/24.webp' }, { src: '/ai-lab/25.webp', thumb: '/ai-lab/thumb/25.webp' },
        { src: '/ai-lab/26.webp', thumb: '/ai-lab/thumb/26.webp' }, { src: '/ai-lab/27.webp', thumb: '/ai-lab/thumb/27.webp' }, { src: '/ai-lab/28.webp', thumb: '/ai-lab/thumb/28.webp' }, { src: '/ai-lab/29.webp', thumb: '/ai-lab/thumb/29.webp' }, { src: '/ai-lab/30.webp', thumb: '/ai-lab/thumb/30.webp' },
        { src: '/ai-lab/31.webp', thumb: '/ai-lab/thumb/31.webp' }, { src: '/ai-lab/32.webp', thumb: '/ai-lab/thumb/32.webp' }, { src: '/ai-lab/33.webp', thumb: '/ai-lab/thumb/33.webp' }, { src: '/ai-lab/34.webp', thumb: '/ai-lab/thumb/34.webp' }, { src: '/ai-lab/35.webp', thumb: '/ai-lab/thumb/35.webp' },
      ],
    },
  ],
}

// Learning Records 学习记录 —— 基于真实学习经历（入学前考取 20+ AI 认证，含百度/阿里/华为等）
// 展示学习过程的阶段记录（非证书墙/奖项墙）：学习过程 + 个人理解 > 证书数量
// date 用"入学前"等真实阶段表述，不杜撰具体日期
export const learningRecords = {
  title: '学习记录',
  subtitle: '入学前完成的 AI 方向学习记录与认证探索，记录从工具接触到应用实践的过程',
  records: [
    {
      title: '大模型应用认证',
      type: '认证证书',
      organization: '阿里云',
      date: '入学前',
      focus: '大语言模型应用',
      reflection:
        '通过系统化学习，初步理解了从提示设计到应用落地的基本路径，对 AI 能力如何接入真实场景有了更具体的认识。',
    },
    {
      title: 'AI 设计方向认证',
      type: '认证证书',
      organization: '阿里云 / 其他平台',
      date: '入学前',
      focus: 'AIGC 设计',
      reflection:
        '学习并尝试多个生成式工具，逐步理解如何把 AI 生成能力用在创作与表达中，而不只是停留在了解。',
    },
    {
      title: 'Prompt Engineering 认证',
      type: '认证证书',
      organization: '阿里云 / 讯飞',
      date: '入学前',
      focus: 'Prompt 设计',
      reflection:
        '认识到好的提示词来自对模型行为的观察与迭代，试着用结构化方式把想法转成更可控的输入。',
    },
    {
      title: 'AI Agent 方向认证',
      type: '认证证书',
      organization: '阿里云 / 讯飞',
      date: '入学前',
      focus: 'AI Agent',
      reflection:
        '了解了智能体的构成与协作方式，对"AI 不只能对话、还能执行任务"有了初步体会。',
    },
    {
      title: '人工智能训练方向认证',
      type: '认证证书',
      organization: '华为 / 阿里云',
      date: '入学前',
      focus: '人工智能训练',
      reflection:
        '接触了模型训练与数据的基础概念，意识到 AI 能力背后是工程与数据的大量积累，这也推动了继续深入学习的想法。',
    },
  ],
}

// AI Desk AI 探索台 —— 映射 site-spec.json V2.0 section id: ai-desk
// Lite Demo · 前端预设交互实验：展示 AI 交互设计能力，非实时聊天机器人
export const aiDesk = {
  title: 'AI 探索台',
  eyebrow: 'Lite Demo · 前端预设交互实验',
  disclaimer: '展示 AI 交互设计能力，而不是实时聊天',
  intro: '选择一个问题，查看我如何用预设交互引导你浏览这份档案。',
  // 交互模式：预设问题 → 意图匹配 → 结构化回答 → 跳转相关档案模块
  qa: [
    {
      id: 'q-intro',
      question: '你是谁？',
      intent: 'intro',
      answer:
        '我是梁家睿，一个正在探索 AI 与 IoT 的准大一学生。这份档案记录了我从兴趣出发、逐步学习并将想法落到实践的过程。',
      link: '关于我的更多信息',
      target: '#hero',
    },
    {
      id: 'q-journey',
      question: '你的成长路线是什么？',
      intent: 'journey',
      answer:
        '从代码启蒙开始，我经历了 AI 探索、能力积累与实践尝试，目前正把方向聚焦到 AI 与物联网的融合上。',
      link: '查看我的成长轨迹',
      target: '#journey',
    },
    {
      id: 'q-learning',
      question: '你如何学习 AI？',
      intent: 'capability',
      answer:
        '我从大模型应用、Prompt 设计、AI Agent 等方向入手，通过系统化学习与动手实践，逐步理解 AI 工具与应用的运作方式。',
      link: '查看我的能力地图',
      target: '#capability',
    },
    {
      id: 'q-works',
      question: '你做过哪些实践？',
      intent: 'works',
      answer:
        '我用 Python 结合 AI 辅助编程开发了双人对战坦克游戏，并在 AI Learning Lab 中持续记录大模型应用的学习实践。',
      link: '查看我的实践项目',
      target: '#works',
    },
    {
      id: 'q-self',
      question: '为什么设计这个 AI 探索台？',
      intent: 'self',
      answer:
        '我希望能展示自己如何设计一个轻量 AI 交互入口——不是接入大模型的聊天机器人，而是用预设问题引导访客浏览真实的成长档案。',
      link: '回到当前模块',
      target: '#ai-desk',
    },
    {
      id: 'q-future',
      question: '你的未来方向是什么？',
      intent: 'future',
      answer:
        '我希望深入 AI 与 IoT 的结合，让智能算法进入真实世界，通过软件、硬件与数据的融合创造更智能的系统。',
      link: '查看未来方向',
      target: '#future',
    },
  ],
}

// Future Vision 未来方向 —— 映射 site-spec.json V2.0 section id: future-vision
// 档案最后的收束：从兴趣探索出发，通过学习与实践形成的 AI × IoT 探索方向
export const futureVision = {
  title: '未来方向',
  eyebrow: '下一步',
  intro: '从兴趣探索出发，通过学习的积累与一次次实践，逐步聚焦到明确的探索方向。',
  directions: [
    {
      id: '01',
      title: 'AI × IoT 探索',
      content: '探索人工智能与物联网结合方向，理解智能系统如何连接现实世界。',
    },
    {
      id: '02',
      title: '工程实践成长',
      content: '通过项目实践，逐步提升设计、开发与解决问题的能力。',
    },
    {
      id: '03',
      title: '持续探索学习',
      content: '保持对人工智能发展的关注，通过实践不断积累和迭代。',
    },
  ],
  closing:
    '从兴趣探索出发，继续通过学习与实践，逐步构建属于自己的 AI × IoT 探索路径。',
}

// Contact 联系方式 —— 映射 site-spec.json V2.0 section id: contact
// 成长档案最后的信息入口：让读者找到真实身份与项目痕迹（非商业联系页）
export const contact = {
  title: '联系我',
  eyebrow: '联系方式',
  intro: '如果你也关注人工智能、软件开发与智能设备，欢迎交流探索。',
  email: { label: 'QQ 邮箱', value: 'jiarui_liang@qq.com', placeholder: false, mailto: true },
  emailAlt: { label: 'Gmail', value: 'youxinshi1217@gmail.com', placeholder: false, mailto: true },
  github: { label: 'GitHub', value: 'https://github.com/youxinshi1217', placeholder: false },
  closingText: '期待与你交流 AI × IoT 的无限可能',
}

export default { site, hero, journey, capability, works, learningRecords, aiDesk, futureVision, contact }
