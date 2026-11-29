# Changelog

O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/), e o projeto
usa [versionamento semântico](https://semver.org/lang/pt-BR/).

## [Não lançado]

## [0.1.6] - 2026-11-28

### Corrigido

- O inventário de paridade (`paridade.json`) aponta para o teste do celular na casca, que
  substituiu o da janela estreita, e descreve o celular de agora. Sem isso o RoqueOS
  reprovava a pin da 0.1.5.

## [0.1.5] - 2026-11-28

### Mudado

- **O Quadro Branco mora na casca do kit (`@roqueos-apps/ui` 0.8.2)**: os quadros viram o menu
  da esquerda, que abre recolhido em trilho (app de ferramenta: a lateral das ferramentas já
  ocupa a esquerda) e alterna com Cmd ou Ctrl+B pelo `sistema.atalhos`. O nome do quadro aberto
  é o título da barra. No celular (o `sistema.tela`) é uma faixa só no topo, com desfazer,
  refazer, a IA e Mais ações; a gaveta leva os quadros e as ferramentas.
- O app declara as capacidades `tela` e `atalhos` (app-sdk 0.4.0).

## [0.1.4] - 2026-11-28

### Mudado

- O `app-sdk` sobe para a 0.4.0, que traz `sistema.tela` (celular ou mesa, ponteiro e área
  segura) e `sistema.atalhos` como capacidades opcionais.
- O kit `@roqueos-apps/ui` sobe para a 0.8.0: o texto e os botões do kit passam de 4,5:1 de
  contraste no tema claro e no escuro (0.7.0), e a casca de app fica disponível.

### Adicionado

- A documentação no padrão da família: o conjunto em `docs/` (inglês, o principal) com o par em
  `docs/pt-BR/`, declarado em `docs/docs.json` e medido pelo `roqueos-docs`. O README e o
  CONTRIBUTING passam a ser em inglês, com `README.pt-BR.md` e `docs/pt-BR/CONTRIBUTING.md`. O
  README dizia que a dizimação tira três de cada quatro pontos; o código guarda metade, e é o
  que os documentos dizem agora.

### Mudado

- O kit de interface (`@roqueos-apps/ui`) entra por HTTPS (`github:roqueos-apps/ui#v0.6.0`), no
  mesmo commit de antes (`d2a66cb`). Pelo `git+ssh` o GitHub Actions não instalava sem chave,
  nem com o repo aberto (medido em 29/09 no `verificar`: `Permission denied (publickey)`).

## [0.1.3] - 2026-09-28

### Adicionado

- O `.rosboard` abre de volta no Quadro Branco. Ele guardava o arquivo nos Documentos e não
  abria nenhum, nem dentro do RoqueOS, antes de sair: o duplo clique no Finder dizia que o
  arquivo não era suportado. Agora o duplo clique e o "abrir com" entregam o arquivo pela
  capacidade `abertura` do `app-sdk`. Com conta, ele vira um quadro novo da conta, com o nome de
  dentro do arquivo (ou o do arquivo), e as imagens embutidas viram anexo; no quadro da memória,
  entra no aberto, e desfazer volta ao desenho de antes. O que não é quadro avisa e não mexe em
  nada.

### Mudado

- O `.rosboard` é gravado com o tipo `application/vnd.roqueos.rosboard+json`, o que o
  `app.json` declara em `abre`. O formato de dentro é o mesmo (`version: 2`).

## [0.1.2] - 2026-09-28

### Mudado

- O SDK pinado na tag `v0.3.0` do `app-sdk`, que está na `main`, no lugar do commit do PR #5.
  O código do SDK que o app usa é o mesmo: entre os dois só mudaram o CHANGELOG e o
  `tag-na-main` do próprio SDK. É esta a versão que o RoqueOS pina.

## [0.1.1] - não instalada: pinava o SDK num commit do PR #5

A auditoria de paridade de 28/09/2026 (Goal 28): o founder pediu que nenhuma funcionalidade
se perdesse na saída do núcleo.

### Adicionado

- `paridade.json`: o inventário do que o Quadro Branco fazia dentro do RoqueOS, item por item, e
  o que aconteceu com cada coisa na saída (86 itens: 73 mantidas, 13 mudaram, 0 perdidas). Cada
  item cita o teste deste repo que o prova, ou a evidência, e o RoqueOS confere o arquivo no
  pacote instalado: teste citado que não existe mais, estado de dúvida ou perda sem decisão
  escrita reprovam. O arquivo vai no pacote (`files`).

### Corrigido

- **A falha de rede ao trocar de quadro não grava mais um quadro por cima do outro.** O
  quadro aberto fica como estava, com o aviso de que o escolhido não abriu. Apagar o quadro
  aberto com o próximo fora do ar mostra a tela de erro com o tentar de novo, e a lista sem
  último aberto abre o primeiro quadro em vez de criar um novo.
- **Quem desenha sem conta e entra com a Lousa aberta não perde o desenho**: ele vira um
  quadro novo da conta (as imagens embutidas viram anexo), e espera a próxima abertura se a
  primeira falhar. Trocar de conta não grava mais o quadro de antes na conta nova.
- **O `.rosboard` leva as imagens dentro**, e não o anexo, que só a conta de quem guardou abre.
- **A imagem acima de 10 MB entra redesenhada menor**, em vez de recusada.

### Mudado

- Abrindo os quadros, a barra do carregando corre, parada no perfil leve (kit `ui` 0.6.0); a
  folha do celular fecha também arrastando a alça.

## [0.1.0] - não instalada: pinava o SDK num commit do PR #5

O Quadro Branco sai do RoqueOS para o próprio repositório, falando com ele pelo `app-sdk` 0.3.0
e desenhado com o kit `ui` 0.3.0. Para quem usa, os quadros continuam onde estavam: mesmo lugar
na conta, mesmos campos, o mesmo índice, e as imagens de antes abrem como abriam. A
`v0.1.0` pina o SDK num commit do PR #5 do `app-sdk`; quando a 0.3.0 tiver a tag dela na
`main`, sai a versão pinada nela, e é essa que ganha data: a 0.1.2.

### Mudado

- A imagem colada no quadro vira um anexo do app: o elemento guarda o id, e a imagem abre em
  qualquer aparelho da pessoa. Antes ela ia para as Imagens dos Arquivos e o quadro guardava o
  endereço de download; agora ela não aparece mais no Finder (é do quadro), e o endereço não
  fica gravado no quadro.
- O PNG e o PDF exportados levam as imagens. Antes o SVG que vira imagem apontava para o
  endereço de fora, que o navegador não busca dentro de um SVG, e a imagem saía em branco.
- O painel de IA é o do sistema, só de leitura, com as duas ações da Lousa (agrupar em temas e
  tirar as ações) no idioma de quem usa.
- A falha de rede ao abrir mostra o erro com "Tentar novamente". Antes ela virava "nenhum
  quadro", e a Lousa criava um quadro novo e gravava o índice só com ele, por cima da lista.
- Apagar o quadro aberto não o grava de volta. Antes, a troca para o próximo quadro salvava o
  apagado, que ficava na conta, fora da lista.
- A conta trocou com a Lousa aberta: o que esperava para gravar não vai para a conta nova, e
  os quadros dela abrem. Antes a Lousa continuava no quadro da conta anterior.
- A borracha tem ícone: o de antes (`ink_eraser`) não existe na fonte do RoqueOS, e o botão
  mostrava o nome escrito.
- As opções "Preenchimento" e "Mostrar Grade" têm o texto ao lado do interruptor clicável.
- Quinze textos que estavam em inglês em oito idiomas foram traduzidos (quadros, cor, nota
  adesiva, os avisos de quadro grande, simplificado, exportado e de imagem), e a descrição do
  app também.
- A Lousa de celular vale para a janela estreita, e não só para a tela pequena: uma janela
  estreita na mesa também ganha a barra curta e as ferramentas na folha.
