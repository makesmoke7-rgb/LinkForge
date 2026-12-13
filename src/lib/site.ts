// Configuração central da landing page.
// Quando login/cadastro existirem, preencha as rotas abaixo (ex.: "/entrar", "/cadastro")
// e todos os botões passam a funcionar automaticamente.
export const ROTAS: { login: string | null; cadastro: string | null } = {
  login: null,
  cadastro: null,
};

// Enquanto não há cadastro, "Criar minha página" leva à seção de planos.
export const HREF_CRIAR: string = ROTAS.cadastro ?? "#planos";

export const NAV = [
  { href: "#inicio", label: "Início" },
  { href: "#recursos", label: "Recursos" },
  { href: "#como-funciona", label: "Como funciona" },
  { href: "#planos", label: "Planos" },
];
