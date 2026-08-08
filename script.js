const API_KEY = "AIzaSyBZhY77q21Igj9hlf8KSneRFKhJI4JGhs0";

const $ = s => document.querySelector(s);

const form = $("#searchForm");
const input = $("#query");
const btn = $("#searchBtn");
const list = $("#list");
const status = $("#status");
const errorBox = $("#errorBox");

function esc(x) {
    return String(x ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    }[c]));
}

function showError(title, message, details = "") {
    errorBox.innerHTML =
        `<strong>${esc(title)}</strong>` +
        `${esc(message)}` +
        (details ? `<br><br><small>${esc(details)}</small>` : "") +
        `<br><button onclick="location.reload()">Reload</button>`;

    errorBox.classList.remove("hidden");
}

function clearError() {
    errorBox.classList.add("hidden");
    errorBox.textContent = "";
}

function explain(code, apiMessage) {
    if (code === 400) {
        return [
            "Invalid API request",
            "Google rejected the request. Check your YouTube Data API v3 configuration.",
            apiMessage
        ];
    }

    if (code === 403) {
        const msg = String(apiMessage || "").toLowerCase();

        if (msg.includes("quota")) {
            return [
                "YouTube API quota exceeded",
                "Your project's daily YouTube API quota has been reached.",
                apiMessage
            ];
        }

        if (
            msg.includes("referer") ||
            msg.includes("referrer")
        ) {
            return [
                "API key restriction blocked the request",
                "Your GitHub Pages domain is not allowed by the API key restriction.",
                apiMessage
            ];
        }

        if (msg.includes("api key")) {
            return [
                "API key rejected",
                "Check that the API key is active and YouTube Data API v3 is enabled.",
                apiMessage
            ];
        }

        return [
            "YouTube API access denied",
            "Check API restrictions and YouTube Data API v3.",
            apiMessage
        ];
    }

    if (code === 429) {
        return [
            "Too many requests",
            "Try again after a short wait.",
            apiMessage
        ];
    }

    if (code >= 500) {
        return [
            "YouTube server error",
            "YouTube returned a temporary server error.",
            apiMessage
        ];
    }

    return [
        "Search failed",
        "Check your internet connection and API configuration.",
        apiMessage
    ];
}

async function search(term) {

    clearError();

    term = term.trim();

    if (!term) {
        showError(
            "Missing search term",
            "Type a song, artist, or video title."
        );
        return;
    }

    /*
     * IMPORTANT:
     * If you see the API-key message after replacing
     * YOUR_NEW_API_KEY_HERE, your browser is loading an
     * old cached script.js.
     */

    if (
        !API_KEY ||
        API_KEY === "YOUR_NEW_API_KEY_HERE"
    ) {
        showError(
            "API key is not configured",
            "The current script.js does not contain your new API key."
        );
        return;
    }

    btn.disabled = true;
    btn.textContent = "Searching…";

    status.textContent = "Connecting to YouTube…";

    list.innerHTML =
        '<div class="loading">Searching live results…</div>';

    try {

        const url =
            new URL(
                "https://www.googleapis.com/youtube/v3/search"
            );

        url.searchParams.set("part", "snippet");
        url.searchParams.set("q", term);
        url.searchParams.set("type", "video");
        url.searchParams.set("maxResults", "12");
        url.searchParams.set("key", API_KEY);

        const response = await fetch(url);

        let data = {};

        try {
            data = await response.json();
        } catch {
            data = {};
        }

        if (!response.ok) {

            const error = explain(
                response.status,
                data?.error?.message
            );

            throw {
                friendly: error[0],
                message: error[1],
                detail: error[2]
            };
        }

        const items = data.items || [];

        status.textContent =
            `Live results for "${term}"`;

        if (!items.length) {
            list.innerHTML =
                '<div class="loading">No YouTube videos found.</div>';

            return;
        }

        list.innerHTML = items.map(video => {

            const thumbnail =
                video.snippet?.thumbnails?.high?.url ||
                video.snippet?.thumbnails?.medium?.url ||
                video.snippet?.thumbnails?.default?.url ||
                "";

            const videoId =
                video.id?.videoId || "";

            return `
                <article class="card">

                    <img
                        class="thumb"
                        src="${esc(thumbnail)}"
                        alt=""
                        loading="lazy"
                    >

                    <div class="meta">

                        <h3>
                            ${esc(video.snippet?.title)}
                        </h3>

                        <p>
                            ${esc(video.snippet?.channelTitle)}
                        </p>

                        <small>
                            YouTube video
                        </small>

                    </div>

                    <div class="actions">

                        <a
                            target="_blank"
                            rel="noopener"
                            href="https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}"
                        >
                            ▶ Open
                        </a>

                    </div>

                </article>
            `;

        }).join("");

    } catch (error) {

        list.innerHTML = "";

        status.textContent = "Search failed.";

        showError(
            error.friendly || "Network error",
            error.message || "Unable to connect to YouTube.",
            error.detail || ""
        );

    } finally {

        btn.disabled = false;
        btn.textContent = "Search";
    }
}

form.addEventListener("submit", event => {

    event.preventDefault();

    search(input.value);

});

document
    .querySelectorAll(".chips button")
    .forEach(button => {

        button.addEventListener("click", () => {

            input.value = button.dataset.q;

            search(input.value);

        });

    });
