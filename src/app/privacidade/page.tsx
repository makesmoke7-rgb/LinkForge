
import Link from "next/link";

const contato = "linkforger01@gmail.com";

export const metadata = {
  title: "Política de Privacidade | LINKFORGE",
  description: "Saiba como o LINKFORGE coleta, utiliza e protege seus dados pessoais.",
};

const secao = "mt-10";
const titulo = "text-xl font-semibold text-white";
const paragrafo = "mt-3 leading-7 text-white/65";

export default function PrivacidadePage() {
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
          Política de Privacidade
        </h1>
        <p className="mt-3 text-sm text-white/45">
          Última atualização: 15 de dezembro de 2026.
        </p>

        <p className={paragrafo}>
          Esta Política de Privacidade explica como o LINKFORGE coleta,
          utiliza, armazena e protege dados pessoais durante a utilização
          da plataforma. Nosso objetivo é tratar essas informações com
          transparência e respeitar a legislação brasileira, especialmente
          a Lei Geral de Proteção de Dados Pessoais (LGPD).
        </p>

        <section className={secao}>
          <h2 className={titulo}>1. Responsável pelo tratamento</h2>
          <p className={paragrafo}>
            Responsável informado pela plataforma: Anderson Pereira do
            Nascimento.
          </p>
          <p className={paragrafo}>
            Para dúvidas, solicitações ou assuntos relacionados à privacidade,
            entre em contato pelo e-mail:
            {" "}
            <a className="text-ember hover:underline" href={`mailto:${contato}`}>
              {contato}
            </a>.
          </p>
        </section>

        <section className={secao}>
          <h2 className={titulo}>2. Quais dados podemos coletar</h2>
          <p className={paragrafo}>
            Dependendo da utilização da plataforma, poderemos tratar as
            seguintes informações:
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-6 leading-7 text-white/65">
            <li>Dados de cadastro, como endereço de e-mail e identificador da conta.</li>
            <li>Dados das páginas criadas, como textos, imagens, preços e links.</li>
            <li>Dados de utilização, como visitas, cliques e atividades na plataforma.</li>
            <li>Dados necessários ao checkout, como nome, e-mail, telefone e CPF do comprador.</li>
            <li>Dados necessários à contratação de planos e ao processamento de pagamentos.</li>
            <li>Informações técnicas, como registros de acesso e dados do dispositivo ou navegador, quando disponibilizados.</li>
          </ul>
          <p className={paragrafo}>
            Não solicitamos dados pessoais sem uma finalidade relacionada
            à prestação dos serviços ou ao cumprimento de obrigações legais.
          </p>
        </section>

        <section className={secao}>
          <h2 className={titulo}>3. Como utilizamos os dados</h2>
          <p className={paragrafo}>
            As informações poderão ser utilizadas para:
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-6 leading-7 text-white/65">
            <li>Criar e administrar contas de usuários.</li>
            <li>Permitir a criação, edição e publicação de páginas.</li>
            <li>Processar pagamentos e administrar assinaturas.</li>
            <li>Registrar pedidos e disponibilizar informações aos vendedores responsáveis.</li>
            <li>Apresentar estatísticas de visitas e cliques.</li>
            <li>Prevenir fraudes e proteger a segurança da plataforma.</li>
            <li>Prestar suporte e responder solicitações.</li>
            <li>Cumprir obrigações legais e regulatórias.</li>
          </ul>
        </section>

        <section className={secao}>
          <h2 className={titulo}>4. Compartilhamento de informações</h2>
          <p className={paragrafo}>
            Alguns dados poderão ser compartilhados com prestadores de serviços
            necessários ao funcionamento do LINKFORGE, sempre de acordo com
            suas finalidades e as medidas de proteção aplicáveis.
          </p>
          <p className={paragrafo}>
            Esses prestadores podem incluir serviços de hospedagem,
            infraestrutura, banco de dados, autenticação e processamento
            de pagamentos.
          </p>
          <p className={paragrafo}>
            Quando uma compra for realizada, os dados necessários poderão
            ser encaminhados ao provedor de pagamento responsável pela
            cobrança.
          </p>
          <p className={paragrafo}>
            O vendedor responsável pela página poderá receber as informações
            necessárias para identificar e atender o pedido realizado pelo
            comprador.
          </p>
          <p className={paragrafo}>
            Não comercializamos dados pessoais dos usuários.
          </p>
        </section>

        <section className={secao}>
          <h2 className={titulo}>5. Armazenamento e segurança</h2>
          <p className={paragrafo}>
            Adotamos medidas técnicas e organizacionais destinadas a proteger
            os dados contra acessos não autorizados, perda, alteração ou
            divulgação indevida.
          </p>
          <p className={paragrafo}>
            O acesso às informações é limitado conforme a necessidade de
            funcionamento da plataforma. Apesar dos esforços de segurança,
            nenhum sistema é totalmente livre de riscos.
          </p>
        </section>

        <section className={secao}>
          <h2 className={titulo}>6. Retenção dos dados</h2>
          <p className={paragrafo}>
            Os dados serão mantidos pelo período necessário para cumprir
            as finalidades descritas nesta política, prestar os serviços,
            atender obrigações legais e proteger direitos.
          </p>
          <p className={paragrafo}>
            Após o encerramento da conta, determinadas informações poderão
            permanecer armazenadas quando houver obrigação legal ou outra
            hipótese legítima que justifique sua conservação.
          </p>
        </section>

        <section className={secao}>
          <h2 className={titulo}>7. Direitos dos titulares</h2>
          <p className={paragrafo}>
            Nos termos da LGPD, o titular poderá solicitar, conforme as
            condições legais aplicáveis:
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-6 leading-7 text-white/65">
            <li>Confirmação da existência de tratamento de dados.</li>
            <li>Acesso aos dados pessoais.</li>
            <li>Correção de informações incompletas ou desatualizadas.</li>
            <li>Anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desconformidade.</li>
            <li>Eliminação dos dados tratados com consentimento, respeitadas as exceções legais.</li>
            <li>Informações sobre compartilhamento de dados.</li>
            <li>Revogação do consentimento, quando essa for a base legal utilizada.</li>
          </ul>
          <p className={paragrafo}>
            Para exercer seus direitos, envie uma solicitação para{" "}
            <a className="text-ember hover:underline" href={`mailto:${contato}`}>
              {contato}
            </a>.
            Poderemos solicitar informações para confirmar sua identidade
            e proteger seus dados.
          </p>
        </section>

        <section className={secao}>
          <h2 className={titulo}>8. Cookies e tecnologias semelhantes</h2>
          <p className={paragrafo}>
            A plataforma poderá utilizar cookies ou tecnologias semelhantes
            para manter sessões de acesso, garantir funcionalidades,
            melhorar a experiência e proteger a segurança dos serviços.
          </p>
          <p className={paragrafo}>
            O usuário poderá controlar cookies pelas configurações do
            navegador, mas algumas funcionalidades poderão deixar de operar
            corretamente.
          </p>
        </section>

        <section className={secao}>
          <h2 className={titulo}>9. Dados de terceiros inseridos pelos usuários</h2>
          <p className={paragrafo}>
            Vendedores que utilizam o LINKFORGE devem ter uma justificativa
            legal para coletar e utilizar os dados dos compradores e devem
            fornecer as informações de privacidade necessárias em seus
            próprios processos de venda.
          </p>
          <p className={paragrafo}>
            Cada vendedor é responsável pelo tratamento que realizar fora
            das finalidades e operações conduzidas pelo LINKFORGE.
          </p>
        </section>

        <section className={secao}>
          <h2 className={titulo}>10. Alterações nesta política</h2>
          <p className={paragrafo}>
            Esta política poderá ser atualizada para refletir mudanças
            nos serviços, nas práticas de tratamento de dados ou na legislação.
            A versão vigente estará disponível nesta página.
          </p>
        </section>

        <section className={secao}>
          <h2 className={titulo}>11. Contato</h2>
          <p className={paragrafo}>
            Para dúvidas, solicitações ou assuntos relacionados à proteção
            de dados pessoais, entre em contato:
          </p>
          <p className={paragrafo}>
            <a className="text-ember hover:underline" href={`mailto:${contato}`}>
              {contato}
            </a>
          </p>
        </section>

        <div className="mt-14 border-t border-white/10 pt-6 text-sm text-white/45">
          <Link href="/termos" className="hover:text-white">
            ← Termos de Uso
          </Link>
        </div>
      </article>
    </main>
  );
}
