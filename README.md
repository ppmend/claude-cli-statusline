<div align="center">

# Barra de status do Claude Code, com mascote

**Português** · [English](README.en.md)

<img src="imagens/pt/demo.svg" alt="Uma sessão do Claude Code: o mascote dança ao lado da barra de status e troca de figurino a cada época" width="880">

Uma barra de status de duas linhas para o [Claude Code](https://code.claude.com), com um mascote que<br>
faz companhia enquanto o Claude trabalha e se veste para as festas do ano.

**[▶ Abrir a galeria interativa](https://ppmend.github.io/claude-cli-statusline/galeria.html?lang=pt)**

[Épocas](#épocas) · [Instalar](#instalar) · [Como funciona](#como-funciona) · [Deixe do seu jeito](#deixe-do-seu-jeito) · [Créditos](#créditos)

</div>

## O que vem nela

- **Um mascote com 42 animações.** Ele pesca, cochila, toma café, faz moonwalk e some numa fumacinha. As cores são suaves e há pausas entre os gestos, porque isso fica na sua tela o dia todo. Quando o Claude espera você, ele só pisca.
- **Oito figurinos de época.** Entram sozinhos, pela data do computador.
- **Contador de compactações**, ao lado da barra de contexto, para você saber quantas vezes a conversa foi resumida.
- **O resto num relance:** relógios, sessão, pasta, branch do git, pull request, modelo, contexto, custo e limites de uso.
- **Nenhuma linha a mais.** O mascote cabe nas duas linhas que a barra já usa.

## Épocas

Clique em um mascote para ir às 42 animações dele.

<table>
<tr>
<td align="center"><a href="#christmas"><img src="imagens/christmas.svg" width="230" alt="Mascote com gorro e roupa de Papai Noel"></a><br><b>Natal</b><br><sub>1º domingo do Advento a 6 de janeiro</sub></td>
<td align="center"><a href="#carnival"><img src="imagens/carnival.svg" width="230" alt="Mascote com penas coloridas"></a><br><b>Carnaval</b><br><sub>De sexta a terça</sub></td>
<td align="center"><a href="#easter"><img src="imagens/easter.svg" width="230" alt="Mascote com orelhas de coelho"></a><br><b>Páscoa</b><br><sub>Domingo de Ramos ao domingo depois da Páscoa</sub></td>
</tr>
<tr>
<td align="center"><a href="#valentines"><img src="imagens/valentines.svg" width="230" alt="Mascote corado, com um coração flutuando"></a><br><b>Dia dos Namorados</b><br><sub>10 a 12 de junho</sub></td>
<td align="center"><a href="#festa-junina"><img src="imagens/festa-junina.svg" width="230" alt="Mascote de camisa xadrez sob um varal de bandeirinhas"></a><br><b>Festas Juninas</b><br><sub>O resto de junho</sub></td>
<td align="center"><a href="#independence"><img src="imagens/independence.svg" width="230" alt="Mascote de camisa verde e amarela"></a><br><b>Semana da Pátria</b><br><sub>1 a 7 de setembro</sub></td>
</tr>
<tr>
<td align="center"><a href="#childrens-day"><img src="imagens/childrens-day.svg" width="230" alt="Mascote com hélice na cabeça e roupa de blocos"></a><br><b>Dia das Crianças</b><br><sub>5 a 12 de outubro</sub></td>
<td align="center"><a href="#halloween"><img src="imagens/halloween.svg" width="230" alt="Mascote virou abóbora, com os olhos acesos"></a><br><b>Halloween</b><br><sub>24 a 31 de outubro</sub></td>
<td align="center"><a href="#everyday"><img src="imagens/everyday.svg" width="230" alt="Mascote sem figurino"></a><br><b>Dia a dia</b><br><sub>O resto do ano</sub></td>
</tr>
</table>

Os objetos também mudam. No Natal, a bolinha vira enfeite, a plantinha vira pinheiro e a chuva vira neve.

### As 42 animações, época por época

<a id="christmas"></a>
<details>
<summary>🎄 <b>Natal</b></summary>
<br>
<img src="imagens/pt/christmas.svg" alt="As 42 animações: Natal" width="880">
</details>

<a id="carnival"></a>
<details>
<summary>🎭 <b>Carnaval</b></summary>
<br>
<img src="imagens/pt/carnival.svg" alt="As 42 animações: Carnaval" width="880">
</details>

<a id="easter"></a>
<details>
<summary>🐰 <b>Páscoa</b></summary>
<br>
<img src="imagens/pt/easter.svg" alt="As 42 animações: Páscoa" width="880">
</details>

<a id="valentines"></a>
<details>
<summary>💘 <b>Dia dos Namorados</b></summary>
<br>
<img src="imagens/pt/valentines.svg" alt="As 42 animações: Dia dos Namorados" width="880">
</details>

<a id="festa-junina"></a>
<details>
<summary>🌽 <b>Festas Juninas</b></summary>
<br>
<img src="imagens/pt/festa-junina.svg" alt="As 42 animações: Festas Juninas" width="880">
</details>

<a id="independence"></a>
<details>
<summary>🇧🇷 <b>Semana da Pátria</b></summary>
<br>
<img src="imagens/pt/independence.svg" alt="As 42 animações: Semana da Pátria" width="880">
</details>

<a id="childrens-day"></a>
<details>
<summary>🧸 <b>Dia das Crianças</b></summary>
<br>
<img src="imagens/pt/childrens-day.svg" alt="As 42 animações: Dia das Crianças" width="880">
</details>

<a id="halloween"></a>
<details>
<summary>🎃 <b>Halloween</b></summary>
<br>
<img src="imagens/pt/halloween.svg" alt="As 42 animações: Halloween" width="880">
</details>

<a id="everyday"></a>
<details>
<summary>☕ <b>Dia a dia</b></summary>
<br>
<img src="imagens/pt/everyday.svg" alt="As 42 animações: Dia a dia" width="880">
</details>

**Quer brincar com elas?** Abra a [galeria interativa](https://ppmend.github.io/claude-cli-statusline/galeria.html?lang=pt): dá para escolher a época, pausar e trocar entre português e inglês.

## Instalar

Precisa de Python 3 e de um Claude Code recente (testado na versão 2.1.356).

```bash
git clone https://github.com/ppmend/claude-cli-statusline.git
cd claude-cli-statusline
python instalar.py
```

Depois feche e abra o Claude Code.

> [!IMPORTANT]
> O instalador **substitui** a sua `~/.claude/statusline.py`. A atual fica guardada em `statusline.py.bak-mascote`, e as configurações em `settings.json.bak-mascote`. Se você personalizou a sua, compare antes.

<details>
<summary><b>Quero só o mascote</b></summary>
<br>

Ele funciona ao lado de qualquer barra com duas linhas ou mais. Copie a pasta `mascote-da-barra` para `~/.claude/skills/` e reabra o Claude Code.

</details>

<details>
<summary><b>Desinstalar</b></summary>
<br>

- **Mascote:** apague `~/.claude/skills/mascote-da-barra`.
- **Barra:** em `~/.claude`, copie `statusline.py.bak-mascote` por cima de `statusline.py` e volte a chave `statusLine` do `settings.json` ao que está em `settings.json.bak-mascote`.

</details>

## Como funciona

São duas peças independentes:

| Peça | O que faz |
|---|---|
| `statusline.py` | O Claude Code roda de tempos em tempos. Ela recebe os dados da sessão e devolve as duas linhas de texto. |
| `mascote-da-barra/` | Um mod do Claude Code. Pega essas duas linhas e desenha o mascote na borda direita, a até 8 quadros por segundo. |

<details>
<summary><b>Como ele cabe em duas linhas?</b></summary>
<br>

Cada caractere vira quatro pixels, com blocos como `▛` e `▟`. Duas linhas dão uma tela de 4 pixels de altura, que é o corpo inteiro. Gorro, orelhas e bandeirinhas são pintados sobre a régua que separa a caixa de texto da barra: são 2 pixels a mais, sem criar linha.

</details>

<details>
<summary><b>Como ele sabe a data?</b></summary>
<br>

Olha o relógio do computador uma vez por minuto. Páscoa, Carnaval e Advento mudam todo ano, então são calculados.

</details>

<details>
<summary><b>Como as compactações são contadas?</b></summary>
<br>

O Claude Code deixa uma marca no histórico da sessão cada vez que resume a conversa. A barra conta essas marcas e guarda onde parou, então nunca relê um arquivo grande.

</details>

<details>
<summary><b>Deixa algo mais lento ou envia dados?</b></summary>
<br>

Com a sessão parada, o Claude Code usou 1,9% de um núcleo com o mascote e 1,1% sem ele. Tudo é lido no seu computador e nada é enviado para fora.

</details>

## Bom saber

- Gorro, orelhas e bandeirinhas só aparecem no layout de tela cheia do Claude Code. No clássico, continuam a roupa e os objetos.
- Se a janela for estreita demais, o mascote sai de cena e o texto fica. Com a barra cheia, precisa de umas 125 colunas.
- A barra mostra a hora do Brasil e de Portugal. Para mudar, edite `clocks()`, na `statusline.py`.
- O contador de compactações depende de um arquivo interno do Claude Code. Se o formato mudar, ele fica em 0 e a barra continua funcionando.
- Testado no Windows 11 com Python 3.12. Não testado em macOS nem Linux.

## Deixe do seu jeito

| Para mudar | Edite |
|---|---|
| As animações e a ordem delas | `ACTS`, em `mascote-da-barra/hooks/gestos.ts` |
| As épocas: datas, figurinos e objetos | `SEASONS`, em `mascote-da-barra/hooks/epocas.ts` |

Um figurino é um desenho pequeno, com uma letra por pixel. Este é o de Papai Noel:

```ts
wear: [
  '....RRRRRRWW', // gorro
  '..WWWWWWWW..', // barra do gorro
  '',             // cabeça
  '',             // olhos
  '..RRRRRRRR..', // camisa
  '..RRRRRRRR..', // pernas
]
```

```bash
claude plugin test mascote-da-barra   # roda os testes
node gera-galeria.mjs                 # refaz a galeria
node gera-imagens.mjs                 # refaz as imagens desta página
```

## Créditos

- **Matheus Edson** ([@MatheusEdson](https://github.com/MatheusEdson)) criou a barra de status original, de duas linhas, que é a base deste projeto.
- **Pedro Mendonça** ([@ppmend](https://github.com/ppmend)) fez o contador de compactações, o mascote, as animações e as épocas, trabalhando com o Claude Code.

## Licença

O código está sob a [licença MIT](LICENSE): use, mude e compartilhe, mantendo o aviso de autoria.

Projeto de fã, não oficial e sem vínculo com a Anthropic. O Claude e o mascote dele pertencem à Anthropic e não fazem parte da licença.
