const repositoryList = document.querySelector("#repository-list");
const repositoryStatus = document.querySelector("#repository-status");

function isValidRepository(repository) {
  if (!repository || typeof repository !== "object" || Array.isArray(repository)) {
    return false;
  }

  const requiredTextFields = ["owner", "name", "description", "url", "starredAt"];
  if (requiredTextFields.some(field => typeof repository[field] !== "string" || !repository[field].trim())) {
    return false;
  }

  let url;
  try {
    url = new URL(repository.url);
  } catch {
    return false;
  }

  if (url.protocol !== "https:" || !/^\d{4}-\d{2}-\d{2}$/.test(repository.starredAt)) {
    return false;
  }

  const date = new Date(`${repository.starredAt}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === repository.starredAt;
}

function renderRepositories(repositories, skippedCount) {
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

  if (skippedCount > 0) {
    const repositoryCount = repositories.length
      ? `${repositories.length} starred ${repositories.length === 1 ? "repository" : "repositories"}`
      : "No valid starred repositories";
    repositoryStatus.textContent = `${repositoryCount}. ${skippedCount} invalid ${skippedCount === 1 ? "entry was" : "entries were"} skipped.`;
    console.warn(`Skipped ${skippedCount} invalid starred repository entries.`);
  } else {
    repositoryStatus.textContent = repositories.length
      ? `${repositories.length} starred ${repositories.length === 1 ? "repository" : "repositories"}`
      : "No starred repositories yet.";
  }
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

    const repositories = data.events.filter(isValidRepository);
    renderRepositories(repositories, data.events.length - repositories.length);
  } catch (error) {
    console.error("Could not load starred repositories:", error);
    repositoryStatus.textContent = "Could not load repositories. Please try again later.";
  }
}

loadRepositories();
