(async () => {
    const status = document.getElementById('level-status');
    const list = document.getElementById('level-list');

    try {
        const response = await fetch('../assets/levels.json');
        if (!response.ok) {
            throw new Error(`Failed to load levels.json: ${response.status}`);
        }
        const { levels } = await response.json();
        if (levels.length === 0) {
            status.textContent = 'No levels are available.';
            return;
        }

        function add(parent, title, url, bell) {
            const item = document.createElement('li');
            const link = document.createElement('a');
            const arrow = document.createElement('span');
            link.className = 'level-link';
            link.href = url;
            link.textContent = title;
            if (bell) {
                const time = document.createElement('time');
                time.textContent = bell;
                link.append(time);
            }
            arrow.className = 'level-arrow';
            arrow.setAttribute('aria-hidden', 'true');
            arrow.textContent = '→';
            link.appendChild(arrow);
            item.appendChild(link);
            parent.appendChild(item);
        }

        const journeys = document.getElementById('journeys');
        DAY_REGISTER.forEach(({ className, startTime }, i) => {
            add(journeys, (i + 1) + '. ' + className, '../?lesson=' + (i + 1), startTime);
        });
        for (const { id, name } of levels) {
            add(list, id === 4 ? 'Mathematics · Single class' : name,
                id === 4 ? '../?level=4&challenge=mathematics' : '../?level=' + encodeURIComponent(id));
        }
        add(list, 'First Court · Explore', '../?level=4&mode=explore');
        add(list, 'Latin · Single class', '../?level=4&challenge=latin');
        add(list, 'Prefect · Practice', '../?level=4&mode=practice&experiment=prefect');
        add(list, 'Paper Trail · Practice', '../?level=4&mode=practice&experiment=paper-trail');
        list.parentElement.hidden = false;
        status.hidden = true;
    } catch (error) {
        console.error('Unable to load the level list', error);
        status.textContent = 'Could not load levels. Reload the page to try again.';
    }
})();
