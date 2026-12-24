/* Questões da Trilha PISA (exemplos de treino, não itens oficiais do PISA). n = nível, c = índice da correta, img = ilustração. */
(function (raiz) {
  "use strict";
  var BANCO = {
    read: { nome: "Leitura", icone: "📖", imagem: "livro", cor: "var(--read)", desc: "Encontrar, entender e avaliar textos", qs: [
      { n: 1, img: "girassol", t: "Ana plantou girassóis no quintal. Depois de duas semanas, as sementes brotaram. Ela regava todas as manhãs.", q: "O que Ana fazia todas as manhãs?", o: ["Regava as plantas", "Colhia flores", "Comprava sementes"], c: 0, e: "O texto diz que ela regava todas as manhãs." },
      { n: 1, img: "gato", t: "O gato Tom dorme no sofá azul durante a tarde.", q: "Onde Tom dorme?", o: ["No jardim", "No sofá azul", "Na cama de Ana"], c: 1, e: "A informação está escrita no texto: no sofá azul." },
      { n: 2, img: "livros", t: "A biblioteca da escola fecha às 17h. Pedro chegou às 17h30 e encontrou a porta trancada.", q: "Por que a porta estava trancada?", o: ["Pedro esqueceu a chave", "Era feriado", "A biblioteca já tinha fechado"], c: 2, e: "Isso não está dito, mas você deduz: 17h30 é depois do fechamento." },
      { n: 2, img: "corrida", t: "Mesmo cansada, Lúcia terminou a corrida. Quando cruzou a linha de chegada, sorriu.", q: "O que a atitude de Lúcia mostra?", o: ["Preguiça", "Persistência", "Medo"], c: 1, e: "Continuar mesmo cansada é persistência." },
      { n: 3, img: "cartaz", t: "Um cartaz diz: “Beba refrigerante todos os dias e tenha mais energia!” O cartaz foi feito por uma fábrica de refrigerantes.", q: "Qual é a melhor crítica a esse cartaz?", o: ["As letras são muito grandes", "Quem escreveu quer vender, então a informação pode ser parcial", "Refrigerante é gelado"], c: 1, e: "Avaliar um texto inclui perguntar quem escreveu e com qual interesse." },
      { n: 3, img: "videogame", t: "Texto A: “Videogames prejudicam o sono.” Texto B: “Em uma pesquisa com 500 jovens, quem jogou depois das 22h dormiu, em média, 1 hora a menos.”", q: "Qual texto apresenta evidência para sua afirmação?", o: ["O texto A", "O texto B", "Nenhum dos dois"], c: 1, e: "O texto B traz dados de uma pesquisa; o A só afirma." }
    ] },
    math: { nome: "Matemática", icone: "🔢", imagem: "numeros", cor: "var(--math)", desc: "Usar números em situações do dia a dia", qs: [
      { n: 1, img: "ovo", t: "", q: "Uma caixa tem 6 ovos. Quantos ovos há em 4 caixas?", o: ["10", "24", "20"], c: 1, e: "4 × 6 = 24." },
      { n: 1, img: "figurinhas", t: "", q: "Léo tinha 15 figurinhas e deu 7 a um amigo. Com quantas ele ficou?", o: ["8", "22", "9"], c: 0, e: "15 − 7 = 8." },
      { n: 2, img: "pizza", t: "", q: "Uma pizza tem 8 fatias. Maria comeu 1/4 da pizza. Quantas fatias ela comeu?", o: ["1", "4", "2"], c: 2, e: "1/4 de 8 é 8 ÷ 4 = 2." },
      { n: 2, img: "onibus", t: "", q: "Um ônibus sai às 14h20 e a viagem dura 45 minutos. A que horas ele chega?", o: ["15h05", "15h15", "14h65"], c: 0, e: "14h20 + 40 min = 15h00; mais 5 min = 15h05." },
      { n: 3, img: "camiseta", t: "", q: "Uma camiseta custa R$ 50 e a loja dá 20% de desconto. Quanto você paga?", o: ["R$ 30", "R$ 45", "R$ 40"], c: 2, e: "20% de 50 é 10. Então 50 − 10 = 40." },
      { n: 3, img: "pao", t: "Vendas de uma padaria: segunda 10 pães, terça 20 pães, quarta 40 pães.", q: "Se o padrão continuar, quantos pães serão vendidos na quinta?", o: ["50", "60", "80"], c: 2, e: "As vendas dobram a cada dia: 40 × 2 = 80." }
    ] },
    sci: { nome: "Ciências", icone: "🔬", imagem: "ciencia", cor: "var(--sci)", desc: "Explicar fenômenos e interpretar evidências", qs: [
      { n: 1, img: "ideia", t: "", q: "Qual destes é uma fonte natural de luz?", o: ["Lanterna", "Sol", "Televisão"], c: 1, e: "O Sol produz luz por conta própria, sem ação humana." },
      { n: 1, img: "folha", t: "", q: "O que as plantas usam para fazer fotossíntese?", o: ["Luz do sol, água e gás carbônico", "Só terra", "Só sombra"], c: 0, e: "Luz, água e gás carbônico são a base da fotossíntese." },
      { n: 2, img: "gelo", t: "Um cubo de gelo foi deixado ao sol e virou água.", q: "Como se chama essa mudança de estado?", o: ["Fusão", "Evaporação", "Condensação"], c: 0, e: "Passar de sólido para líquido é fusão." },
      { n: 2, img: "broto", t: "Uma aluna quer saber se a luz afeta o crescimento do feijão. Ela põe um vaso ao sol e outro no escuro.", q: "O que ela deve manter igual nos dois vasos?", o: ["A quantidade de luz", "A quantidade de água e o tipo de terra", "O tamanho da planta no final"], c: 1, e: "Em um bom experimento, muda-se só uma coisa (a luz) e o resto fica igual." },
      { n: 3, img: "carro", t: "A cidade A tem mais carros e mais poluição do ar que a cidade B.", q: "Qual conclusão é a mais bem sustentada?", o: ["Carros são a única causa da poluição", "A poluição cria carros", "Há relação entre carros e poluição, mas outros fatores também podem influenciar"], c: 2, e: "Os dados mostram associação, não prova de causa única." },
      { n: 3, img: "praia", t: "Em uma praia, o consumo de sorvete e o número de afogamentos aumentam juntos no verão.", q: "Qual explicação é a mais razoável?", o: ["Tomar sorvete causa afogamento", "O calor leva mais gente ao sorvete e à água", "Afogamentos fazem vender sorvete"], c: 1, e: "Uma terceira causa, o calor, explica os dois aumentos." }
    ] }
  };
  if (typeof module !== "undefined" && module.exports) module.exports = BANCO;
  else { raiz.BA = raiz.BA || {}; raiz.BA.bancoPisa = BANCO; }
})(this);
