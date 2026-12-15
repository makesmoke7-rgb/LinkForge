
import Link from "next/link";

const contato = "linkforger01@gmail.com";

export const metadata = {
  title: "Termos de Uso | LINKFORGE",
  description: "Conheça as regras de utilização da plataforma LINKFORGE.",
};

const secao = "mt-10";
const titulo = "text-xl font-semibold text-white";
const paragrafo = "mt-3 leading-7 text-white/65";

export default function TermosPage() {
  return (
    <main className="min-h-screen bg-ink px-5 py-12 text-white sm:py-20">
      <article className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm text-white/50 hover:text-white">
          ← Voltar para o início
        </Link>

        <p className="mt-10 text-xs font-semibold uppercase tracking-[0.2em] text-ember">
          LINKFORGE
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold">
          Termos de Uso
        </h1>
        <p className="mt-3 text-sm text-white/45">
          Última atualização: 15 de dezembro de 2026.
        </p>

        <p className={paragrafo}>
          Estes Termos de Uso estabelecem as condições para utilização da
          plataforma LINKFORGE. Ao criar uma conta ou utilizar nossos serviços,
          você declara que leu e concorda com estas condições.
        </p>

        <section className={secao}>
          <h2 className={titulo}>1. Sobre o LINKFORGE</h2>
          <p className={paragrafo}>
            O LINKFORGE é uma plataforma que permite a criação, personalização
            e publicação de páginas digitais para divulgação de produtos,
            serviços e links. A plataforma também disponibiliza recursos de
            gerenciamento e estatísticas.
          </p>
        </section>

        <section className={secao}>
          <h2 className={titulo}>2. Cadastro e conta</h2>
          <p className={paragrafo}>
            Para utilizar os recursos que exigem cadastro, o usuário deverá
            fornecer informações verdadeiras, manter seus dados atualizados e
            proteger suas credenciais de acesso.
          </p>
          <p className={paragrafo}>
            O usuário é responsável pelas atividades realizadas em sua conta e
            deverá comunicar ao suporte qualquer suspeita de acesso não
            autorizado.
          </p>
          <p className={paragrafo}>
            A plataforma não deve ser utilizada por pessoas sem capacidade
            legal para aceitar estes termos, salvo quando devidamente
            representadas ou assistidas por seus responsáveis legais.
          </p>
        </section>

        <section className={secao}>
          <h2 className={titulo}>3. Planos e pagamentos</h2>
          <p className={paragrafo}>
            O LINKFORGE poderá disponibilizar planos gratuitos e pagos, com
            limites e funcionalidades diferentes. As condições e os preços
            aplicáveis serão apresentados na própria plataforma.
          </p>
          <p className={paragrafo}>
            O plano Pro possui o preço informado na página de planos e período
            de validade de 30 dias, com renovação mediante novo pagamento.
            A ativação depende da confirmação do pagamento.
          </p>
          <p className={paragrafo}>
            As taxas aplicáveis às vendas realizadas pelos vendedores serão
            informadas de acordo com o plano contratado. Atualmente, o plano
            Free possui taxa de 10% por venda e o plano Pro possui taxa de 5%
            por venda.
          </p>
        </section>

        <section className={secao}>
          <h2 className={titulo}>4. Responsabilidades dos vendedores</h2>
          <p className={paragrafo}>
            O vendedor é responsável pelos produtos e serviços anunciados,
            pela veracidade das informações, preços, imagens e descrições,
            pelo atendimento aos compradores e pelo cumprimento das ofertas.
          </p>
          <p className={paragrafo}>
            Também cabe ao vendedor cumprir suas obrigações legais e
            disponibilizar informações claras sobre entrega, atendimento,
            cancelamentos e demais condições da venda.
          </p>
        </section>

        <section className={secao}>
          <h2 className={titulo}>5. Compras e pagamentos</h2>
          <p className={paragrafo}>
            Quando a compra for realizada por meio do checkout integrado,
            os dados necessários à cobrança poderão ser encaminhados ao
            provedor de pagamento responsável pelo processamento.
          </p>
          <p className={paragrafo}>
            O LINKFORGE fornece recursos tecnológicos para facilitar a
            divulgação e o processamento de pedidos, mas as condições do
            produto, sua entrega e o atendimento relacionado à compra são
            responsabilidades do vendedor, sem prejuízo dos direitos
            assegurados ao consumidor pela legislação aplicável.
          </p>
        </section>

        <section className={secao}>
          <h2 className={titulo}>6. Uso proibido</h2>
          <p className={paragrafo}>
            É proibido utilizar a plataforma para atividades ilegais,
            fraudulentas, enganosas, que violem direitos de terceiros ou que
            divulguem conteúdo proibido pela legislação.
          </p>
          <p className={paragrafo}>
            Também é proibido tentar comprometer a segurança, estabilidade ou
            funcionamento dos serviços, acessar contas de terceiros ou
            utilizar a plataforma para práticas abusivas.
          </p>
        </section>

        <section className={secao}>
          <h2 className={titulo}>7. Disponibilidade e limitações</h2>
          <p className={paragrafo}>
            O LINKFORGE busca manter seus serviços disponíveis, mas poderão
            ocorrer interrupções para manutenção, atualizações, falhas
            técnicas ou situações fora do nosso controle.
          </p>
          <p className={paragrafo}>
            A plataforma poderá atualizar funcionalidades, limites e recursos,
            respeitando a legislação aplicável e as condições contratadas.
          </p>
        </section>

        <section className={secao}>
          <h2 className={titulo}>8. Suspensão e encerramento</h2>
          <p className={paragrafo}>
            Contas que violem estes termos ou sejam utilizadas de forma
            fraudulenta poderão ter funcionalidades suspensas ou ser
            encerradas, observadas as obrigações legais aplicáveis.
          </p>
        </section>

        <section className={secao}>
          <h2 className={titulo}>9. Propriedade intelectual</h2>
          <p className={paragrafo}>
            A identidade visual, marca, código e elementos próprios do
            LINKFORGE são protegidos pela legislação aplicável. O usuário
            mantém a responsabilidade pelos conteúdos que publica e declara
            possuir os direitos necessários para utilizá-los.
          </p>
        </section>

        <section className={secao}>
          <h2 className={titulo}>10. Alterações destes termos</h2>
          <p className={paragrafo}>
            Estes termos poderão ser atualizados para refletir mudanças nos
            serviços ou na legislação. A versão vigente ficará disponível
            nesta página.
          </p>
        </section>

        <section className={secao}>
          <h2 className={titulo}>11. Legislação e contato</h2>
          <p className={paragrafo}>
            Estes termos são regidos pelas leis da República Federativa do
            Brasil, respeitadas as normas de proteção ao consumidor e demais
            disposições aplicáveis.
          </p>
          <p className={paragrafo}>
            Responsável informado pela plataforma: Anderson Pereira do
            Nascimento.
          </p>
          <p className={paragrafo}>
            Dúvidas sobre estes termos:{" "}
            <a className="text-ember hover:underline" href={`mailto:${contato}`}>
              {contato}
            </a>
          </p>
        </section>

        <div className="mt-14 border-t border-white/10 pt-6 text-sm text-white/45">
          <Link href="/privacidade" className="hover:text-white">
            Política de Privacidade →
          </Link>
        </div>
      </article>
    </main>
  );
}
