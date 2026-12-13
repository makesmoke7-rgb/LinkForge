// Configuração central da landing page.
// Login e cadastro compartilham a rota /login (o parâmetro define a aba inicial).
export const ROTAS: { login: string | null; cadastro: string | null } = {
  login: "/login",
  cadastro: "/login?modo=cadastro",
};

// Se o cadastro for desativado (null), "Criar minha página" volta para a seção de planos.
export const HREF_CRIAR: string = ROTAS.cadastro ?? "#planos";

export const NAV = [
  { href: "#inicio", label: "Início" },
  { href: "#recursos", label: "Recursos" },
  { href: "#como-funciona", label: "Como funciona" },
  { href: "#planos", label: "Planos" },
];
