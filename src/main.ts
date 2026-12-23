import './style.css'

// Seleciona o formulário de busca no HTML.
const searchForm = document.querySelector<HTMLFormElement>('#search-form')

// Captura o envio do formulário pelo botão de busca ou pela tecla Enter.
searchForm?.addEventListener('submit', (event) => {
  // Impede que o navegador recarregue a página ao enviar o formulário.
  event.preventDefault()
})
