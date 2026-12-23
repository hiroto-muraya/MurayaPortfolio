// サイトに表示する内容はすべてこのファイルに集約している。
// 「TODO」と書かれた箇所は仮の内容なので、本人の情報に差し替えること。

export type Skill = {
  name: string;
  // public/icons/<名前>.svg のファイル名(拡張子なし)。複数指定で並べて表示
  icons: string[];
};

export type SkillGroup = {
  category: string;
  items: Skill[];
};

// 検索にヒットさせたくない文字列。scripts/encode-text.mjs で変換した値を入れる
export type Hidden = { hidden: string };
export const hidden = (encoded: string): Hidden => ({ hidden: encoded });

export type Article = {
  // 記事の種類(例: Interview)
  type: string;
  // 掲載媒体
  source: string;
  // 記事タイトル。社名の部分は hidden() で指定し、文字列とつなげて並べる
  title: (string | Hidden)[];
  date: string;
  href: string;
};

export type Award = {
  year: string;
  name: string;
};

export type CareerItem = {
  period: string;
  title: string | Hidden;
  projects?: string[];
  // 在籍中の社内表彰(新しいものを上に書く)
  awards?: Award[];
};

export type Project = {
  name: string;
  // アプリのアイコン(public 配下のパス)
  icon?: string;
  summary: string;
  role: string;
  stack: string[];
  highlights: string[];
  // 公開状況の案内(例: 正式リリース前であること)
  status?: string;
  links: { label: string; href: string; note?: string }[];
};

export type Certification = {
  date: string;
  name: string;
  issuer: string;
};

export type Link = {
  label: string;
  href: string;
  handle: string;
};

export const profile = {
  name: "Muraya Hiroto",
  nameJa: "", // TODO: 漢字表記を載せる場合は入力（空なら非表示）
  role: "Backend Engineer",
};

export const skillGroups: SkillGroup[] = [
  {
    category: "Languages",
    items: [
      { name: "Java", icons: ["java"] },
      { name: "C#", icons: ["csharp"] },
      { name: "SQL", icons: ["sql"] },
      { name: "Bash", icons: ["bash"] },
    ],
  },
  {
    category: "Frameworks",
    items: [
      { name: "Spring Boot", icons: ["spring"] },
      { name: ".NET", icons: ["dotnet"] },
      { name: "NUnit", icons: ["nunit"] },
    ],
  },
  {
    category: "Infra / Tools",
    items: [
      { name: "Linux", icons: ["linux"] },
      { name: "Git", icons: ["git"] },
      { name: "GitHub", icons: ["github"] },
      { name: "GitLab", icons: ["gitlab"] },
      { name: "SVN", icons: ["subversion"] },
      { name: "Jenkins", icons: ["jenkins"] },
      { name: "JP1/AJS3", icons: ["jp1"] },
      { name: "PostgreSQL", icons: ["postgresql"] },
    ],
  },
];

// 新しいものを上に書く。社名は hidden() で指定(検索エンジンに拾わせないため)
export const career: CareerItem[] = [
  {
    period: "2023年11月 – 現在",
    title: hidden("KT8zPTU2NTQyOT8OejY/KTQb5P69wOa+1ea/8Pq8"),
    projects: [
      "大手金融業向けバッチシステム開発",
      "航空関連システムの開発・改修・テスト",
      "某メーカー系IT企業の新入社員教育（サブ講師）",
      "PC・スマートフォン・タブレットのキッティング",
    ],
    awards: [
      { year: "2026", name: "年間MVP賞" },
      { year: "2025", name: "資格取得賞" },
    ],
  },
  {
    period: "2023年4月 – 2023年9月",
    title: hidden("aPrZufLYufnYudzZueT+vcDmvtXmv/D6vA=="),
    projects: ["基地局管理システムの運用保守"],
  },
  {
    period: "2023年3月",
    title: "青森大学 ソフトウェア情報学部 卒業",
  },
  {
    period: "2019年3月",
    title: "青森山田高等学校 情報処理科 卒業",
  },
];

export const projects: Project[] = [
  {
    name: "MauFin",
    icon: "/images/maufin-icon.png",
    summary:
      "山の検索から、登山候補の登録、登山計画の作成、計画書のPDF出力、写真付きの登山記録まで行える登山計画・記録Webアプリケーション。",
    role: "バックエンド担当（2人チーム）",
    stack: [
      "Next.js",
      "TypeScript",
      "Supabase",
      "PostgreSQL",
      "Tailwind CSS",
      "Netlify",
      "GitHub",
      "Claude Code",
    ],
    highlights: [
      "7テーブル構成のDB設計と、全テーブルへのRLS適用",
      "マイページ・山検索・登山計画などのAPI実装",
      "Netlifyへのデプロイ・リリースと、リリース後の保守・改修",
    ],
    status: "Released",
    links: [
      {
        label: "MauFin を開く",
        href: "https://maufin.netlify.app/",
      },
    ],
  },
];

// 古いものを上に書く
export const certifications: Certification[] = [
  {
    date: "2020年11月",
    name: "CGエンジニア検定 ベーシック",
    issuer: "CG-ARTS",
  },
  {
    date: "2025年4月",
    name: "Oracle Certified Java Programmer, Silver SE 11",
    issuer: "Oracle",
  },
  {
    date: "2026年9月",
    name: "AWS Certified Cloud Practitioner",
    issuer: "Amazon Web Services",
  },
  {
    date: "2026年9月",
    name: "JP1認定エンジニア",
    issuer: "日立製作所",
  },
  {
    date: "2026年12月",
    name: "JSTQB認定テスト技術者資格 Foundation Level",
    issuer: "JSTQB",
  },
];

export const links: Link[] = [
  {
    label: "GitHub",
    href: "https://github.com/hiroto-muraya",
    handle: "@hiroto-muraya",
  },
  {
    label: "Mail",
    href: "mailto:muraya.hiroto619@gmail.com",
    handle: "muraya.hiroto619@gmail.com",
  },
  {
    label: "note",
    href: "https://note.com/hitto0000/portal",
    handle: "hitto0000",
  },
];

// 掲載記事(新しいものを上に書く)。タイトル中の社名は hidden() にすること
export const articles: Article[] = [
  {
    type: "Interview",
    source: "Wantedly",
    title: [
      "「開発がしたい」SIerから転職して、",
      hidden("8dm54di56dm5+Ni5"),
      "でエンジニアになった話",
    ],
    date: "2026年12月",
    href: "https://www.wantedly.com/companies/company_6567221/post_articles/1108343",
  },
];
