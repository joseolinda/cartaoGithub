const card = document.querySelector("#card");
const usernameInput = document.querySelector("#user");

let debounceTimer = null;
let currentController = null;

const carregarImagem = () => {
  clearTimeout(debounceTimer);

  // Se já existe uma requisição em andamento, cancela
  if (currentController) {
    currentController.abort();
    currentController = null;
  }

  debounceTimer = setTimeout(() => {
    const username = usernameInput.value.trim();
    if (!username) {
      card.classList.remove("loading", "show");
      card.innerHTML = "";
      return;
    }

    card.classList.remove("show");
    card.classList.add("loading");

    const url = "https://api.github.com/users/" + encodeURIComponent(username);
    currentController = new AbortController();

    fetch(url, {
      signal: currentController.signal,
      headers: { Accept: "application/vnd.github+json" },
    })
      .then((resposta) => {
        if (!resposta.ok) {
          if (resposta.status === 404) {
            throw new Error("Usuário não encontrado (404).");
          }
          if (resposta.status === 403) {
            throw new Error("Limite de requisições do GitHub atingido (403). Tente novamente em alguns minutos.");
          }
          throw new Error("Não deu certo. Código: " + resposta.status);
        }
        return resposta.json();
      })
      .then((dados) => {
        const nome = dados.name || dados.login || "Nome não disponível";
        const bio = dados.bio || "Sem bio";

        card.innerHTML = `
          <p><strong>${nome}</strong></p>
          <p>${bio}</p>
          <img src="${dados.avatar_url}" alt="Avatar de ${dados.login || nome}" width="120" height="120" />
        `;
        // exibe com a animação
        card.classList.add("show");
      })
      .catch((e) => {
        if (e.name === "AbortError") return; // ignora cancelamentos
        console.error("Deu erro:", e);
        card.innerHTML = `<p style="color:red">${e.message}</p>`;
        card.classList.remove("show");
      })
      .finally(() => {
        card.classList.remove("loading");
        currentController = null;
      });
  }, 400);
};