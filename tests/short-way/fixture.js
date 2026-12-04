function startShortWayFixture() {
    const button = document.getElementById('enter');
    const menu = document.getElementById('menu');
    const notice = document.getElementById('notice');
    const status = document.getElementById('status');
    const spaces = createFixtureSpaces(GAME_CONFIG);
    const player = new ThresholdPlayer(GAME_CONFIG);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.info.autoReset = false;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    document.body.prepend(renderer.domElement);
    const apertures = new ApertureRenderer(renderer, [spaces.hall, spaces.passage]);

    const start = { x: -.35, y: 0, z: -.15 };
    const lookAt = { x: 4.9, y: 1.69, z: 5.4 };
    function reset() {
        spaces.setMarker(false);
        player.spawn(spaces.hall, start, lookAt);
    }
    function resize() {
        player.resizeCamera(window.innerWidth, window.innerHeight);
        renderer.setSize(window.innerWidth, window.innerHeight);
        apertures.resize();
    }
    function render() {
        apertures.render(player.space, player.camera);
    }

    reset();
    resize();
    // Both small procedural spaces are ready before the button becomes usable.
    renderer.compile(spaces.hall.scene, player.camera);
    renderer.compile(spaces.passage.scene, player.camera);
    render();
    button.disabled = false;

    function isPlaying() {
        return document.pointerLockElement === renderer.domElement;
    }
    let previous = performance.now();
    document.addEventListener('pointerlockchange', () => {
        menu.hidden = isPlaying();
        player.clearInput();
        previous = performance.now();
        if (!isPlaying()) {
            button.textContent = 'Resume';
        }
    });
    document.addEventListener('pointerlockerror', () => {
        status.textContent = 'Mouse capture was denied. Select Enter or Resume to try again.';
    });
    button.addEventListener('click', async () => {
        status.textContent = '';
        try {
            await renderer.domElement.requestPointerLock();
        } catch {
            status.textContent = 'Mouse capture was denied. Select Enter or Resume to try again.';
        }
    });
    window.addEventListener('blur', () => {
        player.clearInput();
        if (isPlaying()) {
            document.exitPointerLock();
        }
    });
    window.addEventListener('resize', () => {
        resize();
        render();
    });
    window.addEventListener('mousemove', event => {
        if (isPlaying()) {
            player.onMouseMove(event);
        }
    });
    function nearMarker() {
        return player.space === spaces.hall && player.position.distanceTo(spaces.markerPosition) < 2.25;
    }
    window.addEventListener('keydown', event => {
        if (!isPlaying()) {
            return;
        }
        const action = getKeyboardAction(event.code, 'standard');
        if (!action) {
            return;
        }
        event.preventDefault();
        if (action === 'restart') {
            if (!event.repeat) {
                reset();
            }
        } else if (action === 'interact') {
            if (!event.repeat && nearMarker()) {
                spaces.setMarker(!spaces.marker.active);
            }
        } else if (action !== 'jump' || !event.repeat) {
            player.pressAction(action);
        }
    });
    window.addEventListener('keyup', event => player.releaseAction(getKeyboardAction(event.code, 'standard')));
    function frame(now) {
        requestAnimationFrame(frame);
        const dt = Math.max(0, Math.min(.05, (now - previous) / 1000));
        previous = now;
        if (isPlaying()) {
            player.update(dt);
            const message = nearMarker() ? 'E · Switch clock marker' : '';
            if (notice.textContent !== message) {
                notice.textContent = message;
            }
            render();
        }
    }
    requestAnimationFrame(frame);

    // Available to the fixture's browser assertions, outside the campaign bootstrap.
    return { player, spaces, renderer, apertures, render, reset };
}

try {
    window.shortWayFixture = startShortWayFixture();
} catch (error) {
    document.getElementById('status').textContent = 'The fixture could not load. Reload the page to retry.';
    console.error(error);
}
