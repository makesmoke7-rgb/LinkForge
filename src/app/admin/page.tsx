
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  atualizarSaque,
  adicionarAdministrador,
  removerAdministrador,
} from "./actions";

type Saque = {
  id: string;
  seller_id: string;
  amount: number | string;
  status: string;
  full_name: string | null;
  cpf: string | null;
  pix_key: string | null;
  whatsapp: string | null;
  admin_note: string | null;
  created_at: string;
  updated_at: string;
  processed_at: string | null;
};

type Administrador = {
  user_id: string;
  role: string;
  created_at: string;
};

type VisaoGeral = {
  total_orders: number;
  paid_orders: number;
  pending_orders: number;
  refunded_orders: number;
  gross_sales: number | string;
  platform_revenue: number | string;
  seller_revenue: number | string;
};

type Pedido = {
  order_id: string;
  seller_id: string;
  product_title: string | null;
  amount: number | string;
  platform_fee: number | string;
  seller_amount: number | string;
  status: string;
  created_at: string;
  paid_at: string | null;
};

type Cliente = {
  buyer_name: string | null;
  buyer_email: string | null;
  buyer_phone: string | null;
  total_orders: number;
  paid_orders: number;
  total_spent: number | string;
  last_order_at: string;
};

const statusInfo: Record<string, { label: string; color: string }> = {
  pending: { label: "Pendente", color: "text-yellow-300 bg-yellow-400/10" },
  approved: { label: "Aprovado", color: "text-blue-300 bg-blue-400/10" },
  processing: { label: "Em processamento", color: "text-purple-300 bg-purple-400/10" },
  paid: { label: "Pago", color: "text-green-300 bg-green-400/10" },
  rejected: { label: "Rejeitado", color: "text-red-300 bg-red-400/10" },
  failed: { label: "Falhou", color: "text-red-300 bg-red-400/10" },
  refunded: { label: "Reembolsado", color: "text-orange-300 bg-orange-400/10" },
  cancelled: { label: "Cancelado", color: "text-gray-300 bg-white/10" },
};

function dinheiro(valor: number | string) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function dataFormatada(valor: string) {
  return new Date(valor).toLocaleString("pt-BR");
}

function Card({
  titulo,
  valor,
  cor = "text-white",
}: {
  titulo: string;
  valor: string | number;
  cor?: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#101119] p-5">
      <p className="text-sm text-gray-400">{titulo}</p>
      <p className={`mt-3 text-2xl font-bold ${cor}`}>{valor}</p>
    </div>
  );
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ sucesso?: string; erro?: string }>;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: autorizado, error: erroAutorizacao } =
    await supabase.rpc("is_current_user_admin");

  if (erroAutorizacao || autorizado !== true) {
    redirect("/dashboard");
  }

  const { data: proprietario } = await supabase.rpc(
    "is_current_user_owner"
  );

  const [
    { data: saquesData, error: erroSaques },
    { data: visaoData, error: erroVisao },
    { data: pedidosData, error: erroPedidos },
    { data: clientesData, error: erroClientes },
  ] = await Promise.all([
    supabase.rpc("admin_list_withdrawals"),
    supabase.rpc("admin_platform_overview"),
    supabase.rpc("admin_list_orders"),
    supabase.rpc("admin_list_customers"),
  ]);

  const saques = (saquesData ?? []) as Saque[];
  const visao = (visaoData?.[0] ?? null) as VisaoGeral | null;
  const pedidos = (pedidosData ?? []) as Pedido[];
  const clientes = (clientesData ?? []) as Cliente[];

  let administradores: Administrador[] = [];

  if (proprietario === true) {
    const { data } = await supabase.rpc("list_admins");
    administradores = (data ?? []) as Administrador[];
  }

  const params = await searchParams;

  const pendentes = saques.filter((s) => s.status === "pending").length;
  const pagos = saques.filter((s) => s.status === "paid").length;
  const total = saques.reduce((soma, s) => soma + Number(s.amount), 0);

  const mensagens: Record<string, string> = {
    "saque-atualizado": "Solicitação de saque atualizada.",
    "admin-adicionado": "Administrador adicionado.",
    "admin-removido": "Administrador removido.",
  };

  const erros: Record<string, string> = {
    "dados-invalidos": "Os dados enviados são inválidos.",
    "limite-texto": "Um dos campos ultrapassou o limite permitido.",
    "nao-foi-possivel-atualizar": "Não foi possível atualizar o saque.",
    "uid-invalido": "O UID informado não é válido.",
    "nao-foi-possivel-adicionar": "Não foi possível adicionar o administrador. Confira se o usuário existe.",
    "nao-foi-possivel-remover": "Não foi possível remover o administrador.",
  };

  return (
    <main className="min-h-screen bg-[#08090d] px-4 py-8 text-white md:px-8">
      <div className="mx-auto max-w-7xl space-y-8">

        <header className="flex flex-col gap-4 border-b border-white/10 pb-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-2 text-xs font-bold uppercase tracking-[0.3em] text-purple-400">
              LINKFORGE CONTROL
            </div>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              Painel administrativo
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              Controle da plataforma, vendas, clientes, saques e administradores.
            </p>
          </div>

          <a
            href="/dashboard"
            className="w-fit rounded-xl border border-white/10 px-5 py-3 text-sm text-gray-300 transition hover:bg-white/5"
          >
            Voltar ao painel
          </a>
        </header>

        {params.sucesso && mensagens[params.sucesso] && (
          <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-300">
            {mensagens[params.sucesso]}
          </div>
        )}

        {params.erro && erros[params.erro] && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            {erros[params.erro]}
          </div>
        )}

        <section className="space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-purple-400">
              Desempenho
            </p>
            <h2 className="mt-2 text-xl font-bold">
              Visão geral da plataforma
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Indicadores gerais dos pedidos e resultados da LINKFORGE.
            </p>
          </div>

          {erroVisao || !visao ? (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
              Não foi possível carregar os indicadores da plataforma.
              Verifique a função administrativa no Supabase.
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card titulo="Total de pedidos" valor={visao.total_orders} />
                <Card titulo="Pedidos pagos" valor={visao.paid_orders} cor="text-green-300" />
                <Card titulo="Pedidos pendentes" valor={visao.pending_orders} cor="text-yellow-300" />
                <Card titulo="Pedidos reembolsados" valor={visao.refunded_orders} cor="text-red-300" />
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Card titulo="Volume de vendas pagas" valor={dinheiro(visao.gross_sales)} />
                <Card titulo="Receita da LINKFORGE" valor={dinheiro(visao.platform_revenue)} cor="text-purple-300" />
                <Card titulo="Valor dos vendedores" valor={dinheiro(visao.seller_revenue)} cor="text-green-300" />
              </div>
            </>
          )}
        </section>

        <section className="space-y-5 border-t border-white/10 pt-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-purple-400">
              Vendas
            </p>
            <h2 className="mt-2 text-xl font-bold">Histórico de pedidos</h2>
            <p className="mt-1 text-sm text-gray-400">
              Últimos 100 pedidos registrados. Consulta somente leitura.
            </p>
          </div>

          {erroPedidos && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
              Não foi possível carregar o histórico de pedidos.
            </div>
          )}

          {!erroPedidos && pedidos.length === 0 && (
            <div className="rounded-2xl border border-white/10 bg-[#101119] p-8 text-center">
              <p className="font-semibold">Nenhum pedido encontrado</p>
              <p className="mt-2 text-sm text-gray-400">
                Os pedidos registrados aparecerão aqui.
              </p>
            </div>
          )}

          {pedidos.map((pedido) => {
            const info = statusInfo[pedido.status] ?? {
              label: pedido.status,
              color: "text-gray-300 bg-white/10",
            };

            return (
              <article
                key={pedido.order_id}
                className="space-y-4 rounded-2xl border border-white/10 bg-[#101119] p-5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs text-gray-500">Produto</p>
                    <h3 className="mt-1 text-lg font-bold">
                      {pedido.product_title || "Produto sem título"}
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      Pedido: {pedido.order_id}
                    </p>
                  </div>

                  <span className={`w-fit rounded-full px-4 py-2 text-xs font-semibold ${info.color}`}>
                    {info.label}
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="rounded-xl bg-black/20 p-3">
                    <p className="text-xs text-gray-500">Valor do pedido</p>
                    <p className="mt-1 font-semibold">{dinheiro(pedido.amount)}</p>
                  </div>

                  <div className="rounded-xl bg-black/20 p-3">
                    <p className="text-xs text-gray-500">Comissão LINKFORGE</p>
                    <p className="mt-1 font-semibold text-purple-300">
                      {dinheiro(pedido.platform_fee)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-black/20 p-3">
                    <p className="text-xs text-gray-500">Valor do vendedor</p>
                    <p className="mt-1 font-semibold text-green-300">
                      {dinheiro(pedido.seller_amount)}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 border-t border-white/10 pt-4">
                  <p className="text-xs text-gray-500">ID do vendedor</p>
                  <p className="break-all font-mono text-xs text-gray-300">
                    {pedido.seller_id}
                  </p>
                  <p className="text-xs text-gray-500">Criado em</p>
                  <p className="text-sm">{dataFormatada(pedido.created_at)}</p>

                  {pedido.paid_at && (
                    <>
                      <p className="text-xs text-gray-500">Pago em</p>
                      <p className="text-sm">{dataFormatada(pedido.paid_at)}</p>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </section>

        <section className="space-y-5 border-t border-white/10 pt-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-purple-400">
              Relacionamento
            </p>
            <h2 className="mt-2 text-xl font-bold">Central de clientes</h2>
            <p className="mt-1 text-sm text-gray-400">
              Compradores identificados nos pedidos registrados.
            </p>
          </div>

          {erroClientes && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
              Não foi possível carregar os clientes. Verifique a função admin_list_customers no Supabase.
            </div>
          )}

          {!erroClientes && clientes.length === 0 && (
            <div className="rounded-2xl border border-white/10 bg-[#101119] p-8 text-center">
              <p className="font-semibold">Nenhum cliente encontrado</p>
              <p className="mt-2 text-sm text-gray-400">
                Os compradores aparecerão aqui quando houver pedidos com contato informado.
              </p>
            </div>
          )}

          {clientes.map((cliente, indice) => (
            <article
              key={`${cliente.buyer_email ?? "sem-email"}-${cliente.buyer_phone ?? "sem-telefone"}-${indice}`}
              className="space-y-4 rounded-2xl border border-white/10 bg-[#101119] p-5"
            >
              <div>
                <p className="text-xs text-gray-500">Comprador</p>
                <h3 className="mt-1 text-lg font-bold">
                  {cliente.buyer_name || "Nome não informado"}
                </h3>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-black/20 p-3">
                  <p className="text-xs text-gray-500">E-mail</p>
                  <p className="mt-1 break-all text-sm">
                    {cliente.buyer_email || "Não informado"}
                  </p>
                </div>

                <div className="rounded-xl bg-black/20 p-3">
                  <p className="text-xs text-gray-500">Telefone</p>
                  <p className="mt-1 text-sm">
                    {cliente.buyer_phone || "Não informado"}
                  </p>
                </div>

                <div className="rounded-xl bg-black/20 p-3">
                  <p className="text-xs text-gray-500">Total de pedidos</p>
                  <p className="mt-1 text-xl font-bold">
                    {cliente.total_orders}
                  </p>
                </div>

                <div className="rounded-xl bg-black/20 p-3">
                  <p className="text-xs text-gray-500">Pedidos pagos</p>
                  <p className="mt-1 text-xl font-bold text-green-300">
                    {cliente.paid_orders}
                  </p>
                </div>

                <div className="rounded-xl bg-black/20 p-3 sm:col-span-2">
                  <p className="text-xs text-gray-500">Total em compras pagas</p>
                  <p className="mt-1 text-xl font-bold text-purple-300">
                    {dinheiro(cliente.total_spent)}
                  </p>
                </div>
              </div>

              <div className="border-t border-white/10 pt-3">
                <p className="text-xs text-gray-500">Último pedido</p>
                <p className="mt-1 text-sm">
                  {dataFormatada(cliente.last_order_at)}
                </p>
              </div>
            </article>
          ))}
        </section>

        <section className="space-y-5 border-t border-white/10 pt-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-purple-400">
              Financeiro
            </p>
            <h2 className="mt-2 text-xl font-bold">Controle de saques</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card titulo="Solicitações" valor={saques.length} />
            <Card titulo="Saques pendentes" valor={pendentes} cor="text-yellow-300" />
            <Card titulo="Saques pagos" valor={pagos} cor="text-green-300" />
            <Card titulo="Valor solicitado" valor={dinheiro(total)} cor="text-purple-300" />
          </div>
        </section>

        <section className="space-y-5">
          <h2 className="text-xl font-bold">Solicitações de saque</h2>

          {erroSaques && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
              Não foi possível carregar as solicitações de saque.
            </div>
          )}

          {!erroSaques && saques.length === 0 && (
            <div className="rounded-2xl border border-white/10 bg-[#101119] p-8 text-center">
              <p className="font-semibold">Nenhuma solicitação encontrada</p>
              <p className="mt-2 text-sm text-gray-400">
                Quando um vendedor solicitar um saque, ele aparecerá aqui.
              </p>
            </div>
          )}

          {saques.map((saque) => {
            const info = statusInfo[saque.status] ?? {
              label: saque.status,
              color: "text-gray-300 bg-white/10",
            };

            return (
              <article
                key={saque.id}
                className="space-y-5 rounded-2xl border border-white/10 bg-[#101119] p-5 md:p-6"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-gray-400">Valor solicitado</p>
                    <p className="mt-1 text-3xl font-bold">
                      {dinheiro(saque.amount)}
                    </p>
                  </div>

                  <span className={`w-fit rounded-full px-4 py-2 text-xs font-semibold ${info.color}`}>
                    {info.label}
                  </span>
                </div>

                <div className="grid gap-4 rounded-xl bg-black/20 p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500">Nome</p>
                    <p className="mt-1 break-words text-sm">{saque.full_name || "Não informado"}</p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">CPF</p>
                    <p className="mt-1 text-sm">{saque.cpf || "Não informado"}</p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Chave Pix</p>
                    <p className="mt-1 break-all text-sm">{saque.pix_key || "Não informada"}</p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">WhatsApp</p>
                    <p className="mt-1 text-sm">{saque.whatsapp || "Não informado"}</p>
                  </div>

                  <div className="sm:col-span-2">
                    <p className="text-xs text-gray-500">ID do vendedor</p>
                    <p className="mt-1 break-all font-mono text-xs text-gray-300">{saque.seller_id}</p>
                  </div>

                  <div className="sm:col-span-2">
                    <p className="text-xs text-gray-500">ID da solicitação</p>
                    <p className="mt-1 break-all font-mono text-xs text-gray-300">{saque.id}</p>
                  </div>
                </div>

                <p className="text-xs text-gray-500">
                  Solicitado em: {dataFormatada(saque.created_at)}
                </p>

                {saque.admin_note && (
                  <div className="rounded-xl border border-white/10 p-3">
                    <p className="text-xs text-gray-500">Observação administrativa</p>
                    <p className="mt-1 text-sm">{saque.admin_note}</p>
                  </div>
                )}

                {saque.status === "pending" && (
                  <div className="flex flex-wrap gap-3">
                    <form action={atualizarSaque}>
                      <input type="hidden" name="withdrawal_id" value={saque.id} />
                      <input type="hidden" name="status" value="approved" />
                      <button className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500">
                        Aprovar saque
                      </button>
                    </form>

                    <form action={atualizarSaque}>
                      <input type="hidden" name="withdrawal_id" value={saque.id} />
                      <input type="hidden" name="status" value="rejected" />
                      <button className="rounded-xl border border-red-500/30 px-5 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-500/10">
                        Rejeitar
                      </button>
                    </form>
                  </div>
                )}

                {saque.status === "approved" && (
                  <form action={atualizarSaque}>
                    <input type="hidden" name="withdrawal_id" value={saque.id} />
                    <input type="hidden" name="status" value="processing" />
                    <button className="rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold hover:bg-purple-500">
                      Iniciar processamento
                    </button>
                  </form>
                )}

                {saque.status === "processing" && (
                  <div className="space-y-3">
                    <p className="text-sm text-yellow-300">
                      Confirme o pagamento Pix antes de marcar como pago.
                    </p>

                    <form action={atualizarSaque} className="space-y-3">
                      <input type="hidden" name="withdrawal_id" value={saque.id} />
                      <input type="hidden" name="status" value="paid" />
                      <input
                        name="provider_reference"
                        placeholder="Referência do pagamento (opcional)"
                        className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-purple-500"
                      />
                      <button className="rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold hover:bg-green-500">
                        Confirmar Pix pago
                      </button>
                    </form>

                    <form action={atualizarSaque}>
                      <input type="hidden" name="withdrawal_id" value={saque.id} />
                      <input type="hidden" name="status" value="failed" />
                      <button className="rounded-xl border border-red-500/30 px-5 py-3 text-sm text-red-300 hover:bg-red-500/10">
                        Marcar como falhou
                      </button>
                    </form>
                  </div>
                )}
              </article>
            );
          })}
        </section>

        {proprietario === true && (
          <section className="space-y-5 border-t border-white/10 pt-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-purple-400">
                Controle de acesso
              </p>
              <h2 className="mt-2 text-xl font-bold">Administradores</h2>
              <p className="mt-1 text-sm text-gray-400">
                Somente o proprietário pode adicionar ou remover administradores.
              </p>
            </div>

            <form action={adicionarAdministrador} className="flex flex-col gap-3 sm:flex-row">
              <input
                name="user_id"
                required
                placeholder="UID do usuário no Supabase"
                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#101119] px-4 py-3 text-sm outline-none focus:border-purple-500"
              />
              <button className="rounded-xl bg-purple-600 px-6 py-3 text-sm font-semibold hover:bg-purple-500">
                Adicionar administrador
              </button>
            </form>

            <div className="space-y-3">
              {administradores.map((admin) => (
                <div
                  key={admin.user_id}
                  className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#101119] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold">
                      {admin.role === "owner" ? "Proprietário" : "Administrador"}
                    </p>
                    <p className="mt-1 break-all font-mono text-xs text-gray-400">
                      {admin.user_id}
                    </p>
                  </div>

                  {admin.role !== "owner" && (
                    <form action={removerAdministrador}>
                      <input type="hidden" name="user_id" value={admin.user_id} />
                      <button className="rounded-xl border border-red-500/30 px-4 py-2 text-sm text-red-300 hover:bg-red-500/10">
                        Remover acesso
                      </button>
                    </form>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        <footer className="border-t border-white/10 pt-5 text-center text-xs text-gray-500">
          LINKFORGE CONTROL · Área administrativa restrita
        </footer>
      </div>
    </main>
  );
}
