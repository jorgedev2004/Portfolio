export type ProjectCategory = 'frontend' | 'backend' | 'bi';

export interface Project {
  id: string;
  code: string;
  title: string;
  category: ProjectCategory;
  description: string;
  image: string;
  imageFit?: 'cover' | 'contain';
  tags: string[];
  liveUrl?: string;     // Link do site publicado, Swagger ou Dashboard Power BI
  liveLabel?: string;   // Texto do botão (ex: "Abrir site", "Ver dashboard")
  repoUrl?: string;     // Link do repositório no GitHub
}

// Monta o caminho correto dos arquivos da pasta public/ tanto local quanto no GitHub Pages (/Portfolio/)
const asset = (file: string) =>
  `${import.meta.env.BASE_URL}${file.split('/').map(encodeURIComponent).join('/')}`;

export const PROFILE = {
  name: 'Jorge Luís',
  brand: 'Jorge Luís',
  shortTag: 'JL',
  education: 'Engenharia de Computação',
  roleLine: 'Em busca de estágio',
  headlineLead: 'Estudante de tecnologia movido por',
  headlineItalic: 'dados e código.',
  summary:
    'Cursando Engenharia de Computação e em busca de uma oportunidade de estágio em desenvolvimento ou dados para aprender na prática e contribuir com soluções reais.',
  about: [
    'Faço graduação em Engenharia de Computação e gosto de desafios que envolvem lógica, programação e análise de dados — entender um problema, organizar as informações e transformar isso em algo funcional.',
    'Estou em busca de uma oportunidade de estágio onde possa evoluir tecnicamente ao lado de uma equipe, colocar em prática o que venho estudando na faculdade e ajudar a construir boas entregas.',
  ],
  photo: asset('EU.jpg'),
  cvUrl: asset('Curriculo Jorge.pdf'),
  links: {
    github: 'https://github.com/jorgedev2004',
    linkedin: 'https://www.linkedin.com/in/jorgeluisdev/',
    email: 'jorgeluisdev@hotmail.com',
  },
};

export const EXPERIENCES = [
  {
    company: 'Agroline',
    role: 'Estagiário de Dados & BI',
    period: '2 anos · Estágio concluído',
    summary:
      'Atuação na organização de bancos de dados e criação de relatórios para apoiar decisões das áreas internas.',
    highlights: [
      'Manutenção e criação de tabelas utilizando SQL Query.',
      'Desenvolvimento de dashboards interativos no Power BI.',
      'Suporte à tomada de decisões por meio de visualizações e relatórios estratégicos.',
    ],
    techs: ['SQL Query', 'Power BI', 'Modelagem de Tabelas', 'Relatórios Gerenciais'],
  },
];

export const SKILLS = [
  {
    index: 'A',
    category: 'Front-end',
    note: 'Interfaces responsivas e tipadas',
    items: ['React', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'HTML5', 'CSS3'],
  },
  {
    index: 'B',
    category: 'Back-end',
    note: 'APIs, regras de negócio e bancos',
    items: ['Node.js', 'Java', 'REST APIs', 'SQL', 'MongoDB', 'Git & GitHub'],
  },
  {
    index: 'C',
    category: 'BI & Dados',
    note: 'Da consulta à decisão visual',
    items: ['Power BI', 'SQL Queries', 'DAX', 'Power Query / ETL', 'Dashboards Interativos'],
  },
];

export const PROJECTS: Project[] = [
  // --- FRONT-END ---
  {
    id: 'front-1',
    code: '01',
    title: 'Ciclo — Gestor de Assinaturas',
    category: 'frontend',
    description:
      'Aplicação web responsiva para controle de gastos recorrentes com conversão automática de ciclos (mensal, trimestral e anual), alertas de vencimento, gráfico interativo por categoria, exportação em CSV e modo de simulação de cortes com cálculo de economia anual.',
    image: asset('ciclo-capa.jpg'), // Confira abaixo se a extensão real em public/ é .jpg, .jpeg ou .png
    imageFit: 'cover',
    tags: ['React', 'TypeScript', 'Tailwind CSS', 'LocalStorage'],
    liveUrl: 'https://jorgedev2004.github.io/ciclo-assinaturas/',
    liveLabel: 'Abrir projeto',
    repoUrl: 'https://github.com/jorgedev2004/ciclo-assinaturas',
  },

  // --- BACK-END ---
  {
    id: 'back-1',
    code: '02',
    title: 'API de Gestão de Usuários',
    category: 'backend',
    description:
      'Serviço back-end em Node.js responsável pelas rotas de criação, leitura e persistência de dados dos usuários em banco.',
    image: asset('fotoprojeto1.jpg'),
    imageFit: 'cover',
    tags: ['Node.js', 'REST API', 'MongoDB'],
    liveUrl: '', // Cole aqui o link da documentação (Swagger) ou deploy quando publicar
    liveLabel: 'Ver API',
    repoUrl: 'https://github.com/jorgedev2004', // Troque pelo link direto do repositório quando quiser
  },

  // --- BI & DADOS ---
  {
    id: 'bi-1',
    code: '03',
    title: 'Painéis & Consultas SQL (BI)',
    category: 'bi',
    description:
      'Estruturação de consultas SQL e construção de painéis no Power BI para acompanhar indicadores e gerar leitura rápida de resultados.',
    image: asset('imagemsql.png'),
    imageFit: 'contain',
    tags: ['Power BI', 'SQL Query', 'DAX'],
    liveUrl: '', // Cole aqui o link público ("Publicar na Web") do dashboard quando estiver pronto
    liveLabel: 'Abrir painel',
    repoUrl: 'https://github.com/jorgedev2004', // Troque pelo repositório com seus scripts .sql
  },
];