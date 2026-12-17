const repositoryList = document.querySelector("#repository-list");
const repositoryStatus = document.querySelector("#repository-status");

function renderRepositories(repositories) {
  repositoryList.replaceChildren();

  for (const repository of repositories) {
    const item = document.createElement("li");
    item.className = "repository-card";

    const heading = document.createElement("h3");
    const link = document.createElement("a");
    link.href = repository.url;
    link.textContent = `${repository.owner}/${repository.name}`;
    heading.append(link);

    const description = document.createElement("p");
    description.textContent = repository.description;

    const date = document.createElement("time");
    date.dateTime = repository.starredAt;
    date.textContent = `Starred ${new Intl.DateTimeFormat(undefined, {
      dateStyle: "long"
    }).format(new Date(`${repository.starredAt}T00:00:00`))}`;

    item.append(heading, description, date);
    repositoryList.append(item);
  }

  repositoryStatus.textContent = repositories.length
    ? `${repositories.length} starred repositories`
    : "No starred repositories yet.";
}

async function loadRepositories() {
  try {
    const response = await fetch("events.json");
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data.events)) {
      throw new Error("The repository data has an invalid format");
    }

    renderRepositories(data.events);
  } catch (error) {
    console.error("Could not load starred repositories:", error);
    repositoryStatus.textContent = "Could not load repositories. Please try again later.";
  }
}

loadRepositories();
