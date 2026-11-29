// A Lousa como o app-sdk entende um app: o `mount` que o RoqueOS chama, com o sistema falso do
// SDK. O motor tem o spec dele (lousa.spec.js); aqui é a tela: o texto no idioma, a troca ao
// vivo, a janela larga e a estreita, o painel de IA do sistema com as ações da Lousa, o teclado
// só com a janela ativa, e o desmontar que solta tudo.
import { describe, it, expect, afterEach, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { criarSistemaFalso } from '@roqueos-apps/app-sdk/sistema-falso'
import { validarManifesto, verificarSistema } from '@roqueos-apps/app-sdk'
import lousa, { CAPACIDADES } from '../src/index.js'
import { TIPO_DO_ROSBOARD } from '../src/useLousa.js'
import manifesto from '../app.json'

const ANA = { uid: 'ana', nome: 'Ana' }

function montar({ identidade = ANA, idioma = 'pt-BR', ativo = true, tela = {} } = {}) {
  const falso = criarSistemaFalso({
    appId: 'whiteboard',
    identidade,
    idioma,
    colecoes: ['quadros', 'indice'],
    tela,
  })
  const el = document.createElement('div')
  document.body.appendChild(el)
  const montagem = lousa.mount(el, falso.sistema, { windowId: 'w1', ativo })
  const botao = (rotulo) =>
    [...el.querySelectorAll('button')].find(
      (b) => b.getAttribute('aria-label') === rotulo || b.textContent.trim() === rotulo,
    )
  return { ...falso, el, montagem, botao }
}

const abriu = (el) =>
  vi.waitFor(() => {
    expect(el.querySelector('.lousa')).not.toBeNull()
    expect(el.querySelector('.lousa__sobre')).toBeNull()
  })
const tecla = (key, opcoes = {}) =>
  window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...opcoes }))

describe('a Lousa pelo app-sdk', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('o id e as capacidades são os do manifesto, e o manifesto é válido', () => {
    expect(validarManifesto(manifesto)).toEqual([])
    expect([lousa.id, [...lousa.capacidades]]).toEqual([manifesto.id, manifesto.capacidades])
    expect([...CAPACIDADES]).toEqual(manifesto.capacidades)
    const { sistema } = criarSistemaFalso({ colecoes: manifesto.colecoes })
    expect(verificarSistema(sistema, { exigidas: [...CAPACIDADES] }).ok).toBe(true)
  })

  it('o Finder manda o .rosboard para a Lousa: ela declara o tipo que guarda', () => {
    // O RoqueOS entrega o arquivo a quem declara o tipo em `abre` (o duplo clique e o "abrir
    // com"); o mesmo tipo é o que o salvar grava. Sem isto, o .rosboard dava "não suportado".
    expect(manifesto.abre).toEqual([TIPO_DO_ROSBOARD])
    expect(manifesto.capacidades).toContain('abertura')
  })

  it('abre na conta, com a barra no idioma, e o primeiro quadro nasce na conta', async () => {
    const f = montar()
    await abriu(f.el)
    expect(f.botao('Novo quadro')).toBeTruthy()
    expect(f.botao('Desfazer').disabled).toBe(true)
    // O nome do quadro é o título da casca.
    expect(f.el.querySelector('.rui-casca__titulo').textContent).toBe('Sem título')
    expect(f.colecoes.guardado('quadros', 'ana').map((q) => q.name)).toEqual(['Sem título'])
    f.montagem.desmontar()
  })

  it('abrindo os quadros, a barra do carregando corre; parada no perfil leve', async () => {
    // O Quadro Branco de antes abria com o `ROSAppLoader state="loading"`, que tem a barra.
    for (const modoLeve of [false, true]) {
      const falso = criarSistemaFalso({
        appId: 'whiteboard',
        identidade: ANA,
        colecoes: ['quadros', 'indice'],
        modoLeve,
      })
      const abrir = falso.sistema.colecoes.abrir
      // A conta ainda não respondeu: o índice nunca chega.
      falso.sistema.colecoes.abrir = (nome) => ({
        ...abrir(nome),
        ler: () => new Promise(() => {}),
      })
      const el = document.createElement('div')
      document.body.appendChild(el)
      const montagem = lousa.mount(el, falso.sistema, { windowId: 'w1', ativo: true })
      await vi.waitFor(() => expect(el.querySelector('.rui-vazio__barra')).not.toBeNull())
      expect(el.textContent).toContain('Carregando quadro…')
      expect(Boolean(el.querySelector('.rui-vazio__barra--parada'))).toBe(modoLeve)
      montagem.desmontar()
    }
  })

  it('a troca de idioma com a janela aberta troca o texto', async () => {
    const f = montar()
    await abriu(f.el)
    f.mudarIdioma('en-US')
    await vi.waitFor(() => expect(f.botao('New board')).toBeTruthy())
    expect(f.botao('Novo quadro')).toBeUndefined()
    f.montagem.desmontar()
  })

  it('o painel de IA é o do sistema, só de leitura, com as ações da Lousa no idioma', async () => {
    const f = montar()
    await abriu(f.el)
    f.botao('IA').click()
    expect(f.ia.aberto()).toEqual({
      tipo: 'read',
      acento: '#0ea5e9',
      titulo: 'IA',
      aplica: false,
      acoes: ['temas', 'acoes'],
      aberto: true,
    })
    expect(await f.ia.contexto()).toBe('')
    // O mesmo botão fecha, e a Lousa fica sabendo.
    f.botao('IA').click()
    await flushPromises()
    expect(f.ia.aberto()).toBeNull()
    expect(f.botao('IA').getAttribute('aria-pressed')).toBe('false')
    f.montagem.desmontar()
  })

  it('o teclado só mexe na Lousa com a janela ativa', async () => {
    const f = montar({ ativo: false })
    await abriu(f.el)
    const retangulo = () => f.el.querySelector('.ferramentas__ferramenta[aria-label="Retângulo"]')
    tecla('r')
    await flushPromises()
    expect(retangulo().getAttribute('aria-pressed')).toBe('false')
    f.montagem.ativar(true)
    tecla('r')
    await flushPromises()
    expect(retangulo().getAttribute('aria-pressed')).toBe('true')
    f.montagem.desmontar()
  })

  it('no celular: a faixa do topo, os quadros e as ferramentas na gaveta, o resto na folha', async () => {
    const f = montar({ tela: { modo: 'celular' } })
    await abriu(f.el)
    expect([
      Boolean(f.el.querySelector('.rui-cabecalho')),
      Boolean(f.el.querySelector('.lousa__lateral')),
      Boolean(f.el.querySelector('.lousa__zoom-flutuante')),
    ]).toEqual([true, false, true])
    f.botao('Mais ações').click()
    await vi.waitFor(() => expect(f.botao('Salvar')).toBeTruthy())
    f.el.querySelector('.rui-cabecalho__menu').click()
    await flushPromises()
    const gaveta = f.el.querySelector('.rui-gaveta')
    expect(gaveta.querySelector('.rui-item--ativo').textContent.trim()).toBe('Sem título')
    expect(gaveta.querySelector('.ferramentas__ferramenta[aria-label="Caneta"]')).not.toBeNull()
    f.montagem.desmontar()
  })

  it('a casca abre em trilho, o Cmd/Ctrl+B alterna, e o novo quadro tem nome no trilho', async () => {
    const f = montar()
    await abriu(f.el)
    const casca = () => f.el.querySelector('.rui-casca').className
    expect(casca()).toContain('rui-casca--trilho')
    expect(f.el.querySelector('[data-teste="novo-quadro"]').getAttribute('aria-label')).toBe(
      'Novo quadro',
    )
    expect(f.atalhos.disparar({ tecla: 'b', mod: true })).toBe(true)
    await flushPromises()
    expect(casca()).toContain('rui-casca--escondido')
    f.montagem.desmontar()
    expect(f.atalhos.disparar({ tecla: 'b', mod: true })).toBe(false)
  })

  it('o Cmd/Ctrl+B do menu não troca a ferramenta, nem atalho nenhum com modificador', async () => {
    const f = montar()
    await abriu(f.el)
    const ativa = () =>
      f.el
        .querySelector('.lousa__lateral .ferramentas__ferramenta[aria-pressed="true"]')
        ?.getAttribute('aria-label')
    const antes = ativa()
    for (const extra of [{ ctrlKey: true }, { metaKey: true }, { altKey: true }]) {
      tecla('b', extra)
      tecla('s', extra)
      tecla('e', extra)
    }
    await flushPromises()
    expect(ativa()).toBe(antes)
    // Sem modificador, a letra continua sendo a ferramenta.
    tecla('b')
    await flushPromises()
    expect(ativa()).toBe('Caneta')
    f.montagem.desmontar()
  })

  it('o rótulo do atalho do menu segue o idioma, e nada fica preso ao desmontar', async () => {
    const falso = criarSistemaFalso({
      appId: 'whiteboard',
      identidade: ANA,
      colecoes: ['quadros', 'indice'],
    })
    const rotulos = []
    const original = falso.sistema.atalhos
    falso.sistema.atalhos = {
      ...original,
      registrar: (atalho, fn) => (rotulos.push(atalho.rotulo), original.registrar(atalho, fn)),
    }
    const el = document.createElement('div')
    document.body.appendChild(el)
    const montagem = lousa.mount(el, falso.sistema, { windowId: 'w1', ativo: true })
    await abriu(el)
    falso.mudarIdioma('en-US')
    await vi.waitFor(() => expect(rotulos.at(-1)).toBe('Show or hide the menu'))
    expect(rotulos[0]).toBe('Mostrar ou esconder o menu')
    // Registrar de novo não deixa o atalho antigo vivo: um só responde.
    expect(falso.atalhos.disparar({ tecla: 'b', mod: true })).toBe(true)
    montagem.desmontar()
    expect(falso.ouvintesVivos()).toBe(0)
  })

  it('o menu lista os quadros, e escolher um abre ele', async () => {
    const f = montar()
    await abriu(f.el)
    f.el.querySelector('[data-teste="novo-quadro"]').click()
    await vi.waitFor(() =>
      expect(f.el.querySelectorAll('.rui-casca__menu .rui-item[aria-label]').length).toBe(3),
    )
    const quadros = () =>
      [...f.el.querySelectorAll('.rui-casca__lista .rui-item')].map((b) => [
        b.getAttribute('aria-label'),
        b.getAttribute('aria-current'),
      ])
    expect(quadros()).toEqual([
      ['Sem título', null],
      ['Sem título', 'page'],
    ])
    f.el.querySelectorAll('.rui-casca__lista .rui-item')[0].click()
    await vi.waitFor(() => expect(quadros()[0][1]).toBe('page'))
    f.montagem.desmontar()
  })

  it('janela larga: a lateral com as ferramentas, e a folha dos quadros', async () => {
    const f = montar()
    await abriu(f.el)
    expect(f.el.querySelector('.lousa__lateral .ferramentas')).not.toBeNull()
    f.botao('Gerenciar quadros').click()
    await vi.waitFor(() =>
      expect(
        document.body.querySelector('.quadros__item--atual .quadros__nome').textContent.trim(),
      ).toBe('Sem título'),
    )
    f.montagem.desmontar()
  })

  it('desmontar solta o teclado, o painel de IA e os ouvintes do sistema', async () => {
    const pos = vi.spyOn(window, 'addEventListener')
    const tirou = vi.spyOn(window, 'removeEventListener')
    const f = montar()
    await abriu(f.el)
    const nossos = pos.mock.calls.filter(([tipo]) => ['keydown', 'keyup', 'paste'].includes(tipo))
    expect(nossos.map(([tipo]) => tipo).sort()).toEqual(['keydown', 'keyup', 'paste'])
    f.botao('IA').click()
    f.montagem.desmontar()
    for (const [tipo, fn] of nossos)
      expect(
        tirou.mock.calls.some(([t, g]) => t === tipo && g === fn),
        tipo,
      ).toBe(true)
    expect([f.ia.aberto(), f.ouvintesVivos()]).toEqual([null, 0])
    expect(f.el.querySelector('.lousa')).toBeNull()
    // A tecla depois de fechar não chega a lugar nenhum (e não quebra).
    expect(() => tecla('r')).not.toThrow()
  })

  it('sem conta, abre e desenha só na memória', async () => {
    const f = montar({ identidade: { uid: null, nome: null } })
    await abriu(f.el)
    expect(f.colecoes.guardado('quadros', 'ana')).toEqual([])
    expect(f.botao('Novo quadro')).toBeTruthy()
    f.montagem.desmontar()
  })
})
