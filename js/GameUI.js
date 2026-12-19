class GameUI {
    constructor(document) {
        this.document = document;
        this.container = document.getElementById('game-container');
        this.startScreen = document.getElementById('start-screen');
        this.screenTitle = document.getElementById('screen-title');
        this.screenMessage = document.getElementById('screen-message');
        this.resultTiming = document.getElementById('result-timing');
        this.startButton = document.getElementById('start-button');
        this.objective = document.getElementById('objective');
        this.schedulePanel = document.getElementById('schedule-panel');
        this.schoolTime = document.getElementById('school-time');
        this.hourHand = document.getElementById('clock-hour');
        this.minuteHand = document.getElementById('clock-minute');
        this.announcement = document.getElementById('lesson-announcement');
        this.dayCountdown = document.getElementById('day-countdown');
        this.dayRemaining = document.getElementById('day-remaining');
        this.dayUrgency = document.getElementById('day-urgency');
        this.dayLessons = document.getElementById('day-lessons');
        this.restartDayButton = document.getElementById('restart-day-button');
        this.viewStatus = document.getElementById('view-status');
        this.viewToggle = document.getElementById('view-toggle');
        this.optionsButton = document.getElementById('options-button');
        this.optionsScreen = document.getElementById('options-screen');
        this.controlForm = document.getElementById('control-form');
        this.optionsOpen = false;
    }

    configure({ title, message, schedule, destinationNumber = schedule?.roomId, hasClock, hasInteraction, supportsViewToggle, dayMode = false, journey = false }) {
        this.introTitle = title;
        this.introMessage = message;
        this.hasInteraction = hasInteraction;
        this.supportsViewToggle = supportsViewToggle;
        this.dayMode = dayMode;
        this.document.getElementById('timetable-key').hidden = !dayMode;
        this.document.getElementById('school-day-link').hidden = dayMode && !journey;
        this.schedulePanel.className = hasClock ? 'day-timetable' : '';
        if (dayMode) {
            this.schedulePanel.className += ' compact';
            this.document.getElementById('timetable-key').textContent = dayMode ? 'T · Pocket timetable' : '';
        }
        this.document.getElementById('school-clock').hidden = !hasClock;
        this.renderSchedule(schedule, destinationNumber);
    }

    toggleTimetable() {
        const compact = this.schedulePanel.classList.toggle('compact');
        this.document.getElementById('timetable-key').textContent = compact ? 'T · Full timetable' : 'T · Fold timetable';
    }

    task(text) {
        const line = this.document.getElementById('current-task');
        if (line.textContent !== text) {
            line.textContent = text;
            line.hidden = !text;
        }
    }

    destination(schedule, number) {
        if (this.dayMode && (schedule.landmark || schedule.className === 'Latin')) {
            return [number, schedule.landmark].filter(Boolean).join(' · ');
        }
        return schedule.destinationLabel ?? `Room ${number}`;
    }

    renderSchedule(schedule, destinationNumber) {
        this.task('');
        this.destinationNumber = destinationNumber;
        if (schedule) {
            this.document.getElementById('schedule-class-name').textContent = schedule.className;
            this.document.getElementById('schedule-room').textContent = this.destination(schedule, destinationNumber);
            const startTime = this.document.getElementById('schedule-start-time');
            startTime.textContent = schedule.startTime;
            startTime.dateTime = schedule.startTime;
        }
    }

    bindActions({ start, restartDay, toggleView, setOptionsOpen, applyControls }) {
        this.startButton.addEventListener('click', start);
        this.document.addEventListener('keydown', event => {
            if (event.code === 'Enter' && !event.repeat && !this.startScreen.hidden &&
                !this.announcement.hidden && !this.startButton.disabled) {
                event.preventDefault();
                start();
            }
        });
        if (restartDay) {
            this.restartDayButton.addEventListener('click', restartDay);
        }
        this.viewToggle.addEventListener('click', toggleView);
        this.optionsButton.addEventListener('click', () => setOptionsOpen(true));
        this.document.getElementById('options-back').addEventListener('click', () => setOptionsOpen(false));
        this.document.getElementById('restore-controls').addEventListener('click', () => {
            applyControls({ ...DEFAULT_CONTROL_SETTINGS });
        });
        this.controlForm.addEventListener('input', () => applyControls(this.readControls()));
    }

    mountCanvas(canvas) {
        this.container.appendChild(canvas);
    }

    renderPrefect(status, visible) {
        if (!this.prefectStatus && !status) {
            return;
        }
        if (!this.prefectStatus) {
            this.prefectStatus = this.document.createElement('div');
            this.prefectStatus.id = 'prefect-status';
            this.passStatus = this.document.createElement('span');
            this.inspectionStatus = this.document.createElement('span');
            this.inspectionStatus.setAttribute('role', 'status');
            this.prefectStatus.append(this.passStatus, this.inspectionStatus);
            this.container.append(this.prefectStatus);
        }
        const { hasPass, message } = status ?? {};
        this.prefectStatus.hidden = !visible || !(hasPass || message);
        this.passStatus.hidden = !hasPass;
        this.passStatus.textContent = 'Hall Pass';
        this.inspectionStatus.hidden = !message;
        if (this.inspectionStatus.textContent !== (message ?? '')) {
            this.inspectionStatus.textContent = message ?? '';
        }
    }

    exchange(reopen, close, notebook) {
        const page = reopen();
        const box = this.document.createElement('dialog');
        box.id = 'exchange';
        box.classList.toggle('paper', notebook);
        box.setAttribute('aria-labelledby', 'speaker');
        this.container.append(box);
        const leave = () => {
            box.close();
            box.remove();
            close();
        };
        const render = ([name, line, options], isReply = false) => {
            box.replaceChildren();
            const title = this.document.createElement('h2');
            title.id = 'speaker';
            title.textContent = name;
            const message = this.document.createElement('p');
            message.textContent = line;
            message.setAttribute('aria-live', 'polite');
            box.append(title, message);
            const buttonFor = (label, action, key) => {
                const button = this.document.createElement('button');
                if (key) {
                    const shortcut = this.document.createElement('kbd');
                    shortcut.textContent = key;
                    button.append(shortcut);
                }
                button.append(label);
                button.onclick = action;
                box.append(button);
                return button;
            };
            for (const [i, [prompt, select, time]] of options.entries()) {
                const button = buttonFor(prompt, () => render(select(), true), String(i + 1));
                button.dataset.choice = i + 1;
                if (time) {
                    const stamp = this.document.createElement('time');
                    stamp.textContent = time;
                    button.lastChild.before(stamp);
                }
            }
            if (isReply) {
                buttonFor('Back', () => render(reopen()), '⌫').className = 'back';
            }
            buttonFor(notebook || !options.length ? 'Close' : 'Leave', leave, 'Esc').className = 'leave';
            box.querySelector('button').focus({ preventScroll: true });
            box.scrollTop = 0;
        };
        box.oncancel = event => {
            event.preventDefault();
            leave();
        };
        box.onkeydown = event => {
            event.stopPropagation();
            const keys = [...box.querySelectorAll('button')];
            const index = keys.indexOf(this.document.activeElement);
            const digit = Number(event.key);
            if (event.code === 'Tab') {
                return;
            }
            event.preventDefault();
            if (event.repeat) {
                return;
            }
            if (event.code === 'Escape' || (notebook && event.code === 'KeyT')) {
                leave();
            } else if (event.code === 'ArrowDown' || event.code === 'ArrowUp') {
                keys[(index + (event.code === 'ArrowDown' ? 1 : -1) + keys.length) % keys.length].focus();
            } else if (event.code === 'Backspace') {
                box.querySelector('.back')?.click();
            } else if (digit > 0 && keys[digit - 1]?.dataset.choice) {
                keys[digit - 1].click();
            } else if ((event.code === 'Enter' || event.code === 'Space') && keys[index]) {
                keys[index].click();
            }
        };
        render(page);
        box.showModal();
    }

    showPrefectDialogue(hasPass, respond) {
        const dialog = this.document.createElement('dialog');
        dialog.id = 'prefect-dialogue';
        dialog.setAttribute('aria-labelledby', 'prefect-question');
        dialog.innerHTML = '<h2 id="prefect-question">Hall Pass, please.</h2><p></p><button type="button"></button>';
        const action = dialog.querySelector('button');
        dialog.querySelector('p').textContent = hasPass
            ? 'You have a Hall Pass.'
            : 'Without a pass, take the public stairs via the Gatehouse.';
        action.textContent = hasPass ? 'Show Hall Pass' : 'Go back';
        dialog.addEventListener('cancel', event => event.preventDefault());
        dialog.addEventListener('keydown', event => {
            if (event.code === 'Enter' || event.code === 'Space') {
                event.preventDefault();
                event.stopPropagation();
                if (!event.repeat) {
                    action.click();
                }
            }
        });
        action.addEventListener('click', () => {
            dialog.close();
            dialog.remove();
            respond();
        }, { once: true });
        this.container.append(dialog);
        dialog.showModal();
        action.focus();
    }

    setEnabled(enabled) {
        this.startButton.disabled = !enabled;
        this.optionsButton.disabled = !enabled;
    }

    showLoadError(message) {
        this.setEnabled(false);
        this.renderAnnouncement(null);
        this.screenMessage.textContent = message;
    }

    renderSession(session, pointerLockFailed, passageState, day, prefectEncounter) {
        const { phase, schedule, arrivedRoomId } = session;
        const running = phase === 'running';
        this.startScreen.hidden = running || this.optionsOpen || Boolean(prefectEncounter);
        this.optionsScreen.hidden = !this.optionsOpen;
        this.schedulePanel.hidden = !schedule || this.optionsOpen;
        const firstLesson = day?.lessons[0].status === 'active';
        this.restartDayButton.hidden = !day || day.phase === 'complete' || (phase === 'ready' && firstLesson);
        if (passageState || this.passageState) {
            this.startButton.disabled = passageState === 'loading';
            this.passageState = passageState;
        }
        this.renderTiming(session);
        this.renderRegister(day);
        if (!running) {
            this.caption('');
        }
        this.renderResultTiming(phase, session.arrivalMarginMs, Boolean(day));
        if (day) {
            this.renderDayLessons(day.lessons);
            this.document.getElementById('schedule-heading').textContent =
                day.phase === 'complete' ? 'Last class' : 'Next class';
        }

        const lesson = day?.phase === 'attended' ? day.lessons.find(item => item.status === 'upcoming') :
            schedule && (phase === 'ready' || phase === 'late') ? { schedule, roomNumber: this.destinationNumber } : null;
        if (day?.phase === 'attended' && lesson) {
            this.renderSchedule(lesson.schedule, lesson.roomNumber);
        }
        this.renderAnnouncement(passageState || this.optionsOpen ? null : lesson, phase);

        if (running) {
            return;
        }
        this.renderObjective('');
        const arrival = schedule?.destinationLabel ? `You arrived at ${schedule.destinationLabel}. ` : '';
        if (day?.phase === 'attended') {
            this.screenTitle.textContent = `${day.className} attended`;
            this.screenMessage.textContent = `${arrival}Class ends at ${day.endTime}. Next class is ${day.nextClassName}.`;
            this.startButton.textContent = 'Go to next class';
        } else if (day?.phase === 'complete') {
            this.screenTitle.textContent = 'Day Complete';
            const corrected = day.lessons.some(row => row.mark && row.schedule.roomId === 'catalogue-room');
            this.screenMessage.textContent = day.lessons.some(row => row.mark) ?
                (corrected ? 'Present for Latin. ' : '') +
                (day.lessons.some(row => row.mark && row.schedule.roomId === 'anatomy') ?
                    'Present for Anatomy. Frog also present. ' : '') + 'Present for Botany.' : `${arrival}All lessons attended.`;
            this.startButton.textContent = 'Restart Day';
        } else if (phase === 'late') {
            this.screenTitle.textContent = 'You’re Late!';
            this.screenMessage.textContent = `${schedule.className} started at ${schedule.startTime} in ${schedule.destinationLabel ?? `Room ${this.destinationNumber}`}.`;
            this.startButton.textContent = day ? `Retry ${day.className}` : 'Retry';
        } else if (phase === 'arrived') {
            this.screenTitle.textContent = 'You made it to class!';
            const destination = schedule?.destinationLabel ?? `Room ${this.destinationNumber ?? arrivedRoomId}`;
            this.screenMessage.textContent = arrivedRoomId ? `You arrived at ${destination}.` : 'Level complete.';
            this.startButton.textContent = 'Play Again';
        } else if (passageState === 'loading' || passageState === 'failed') {
            const failed = passageState === 'failed';
            this.screenTitle.textContent = failed ? 'Passage unavailable' : 'Loading passage…';
            this.screenMessage.textContent = failed ? 'The passage could not load. You can retry from here.' : 'The game is paused.';
            this.startButton.textContent = failed ? 'Retry passage' : 'Loading…';
        } else if (phase === 'paused') {
            this.screenTitle.textContent = 'Paused';
            this.screenMessage.textContent = pointerLockFailed
                ? 'Could not capture the cursor. Click Resume to try again.'
                : 'Click Resume to continue.';
            this.startButton.textContent = 'Resume';
        } else {
            if (day) {
                const number = day.lessons.findIndex(item => item.status === 'active') + 1;
                this.screenTitle.textContent = `School Day · Class ${number} of ${day.lessons.length}`;
            } else {
                this.screenTitle.textContent = this.introTitle;
            }
            this.screenMessage.textContent = day
                ? `Next class is ${schedule.className} in ${schedule.destinationLabel ?? `Room ${this.destinationNumber}`}.` : this.introMessage;
            this.startButton.textContent = firstLesson ? 'Begin School Day' : schedule ? 'Begin Journey' : 'Start Game';
        }
    }

    renderResultTiming(phase, marginMs, dayMode) {
        const visible = marginMs != null && !this.optionsOpen;
        this.resultTiming.hidden = !visible;
        if (!visible) {
            this.resultTiming.textContent = '';
            return;
        }
        const seconds = Math.floor(Math.abs(marginMs) / 1000);
        if (phase === 'arrived' && marginMs <= 0) {
            this.resultTiming.textContent = 'Late attendance recorded.';
            return;
        }
        const duration = `${seconds} active ${seconds === 1 ? 'second' : 'seconds'}`;
        if (phase === 'arrived') {
            this.resultTiming.textContent = seconds ? `Arrived ${duration} before the bell.` :
                'Arrived less than one active second before the bell.';
        } else {
            const timing = seconds ? `Late by ${duration}.` : 'The bell rang before you arrived.';
            this.resultTiming.textContent = dayMode ? `${timing} Retry keeps your earlier attendances.` : timing;
        }
    }

    renderAnnouncement(lesson, phase) {
        this.announcement.hidden = !lesson;
        this.startScreen.className = lesson ? 'lesson-summons' : '';
        this.screenMessage.hidden = Boolean(lesson && phase === 'ready');
        this.screenTitle.hidden = this.screenMessage.hidden && !this.dayMode;
        if (lesson) {
            const { schedule, roomNumber } = lesson;
            this.document.getElementById('announcement-class').textContent = schedule.className;
            this.document.getElementById('announcement-room').textContent = schedule.landmark ? this.destination(schedule, roomNumber) : schedule.announcementRoom ?? schedule.destinationLabel ?? `Room ${roomNumber}`;
            this.document.getElementById('announcement-bell').textContent = `Arrive before ${schedule.startTime}`;
        }
    }

    renderDayLessons(lessons) {
        this.dayLessons.hidden = false;
        const labels = { earlier: 'Earlier', attended: 'Attended', active: 'Now', upcoming: 'Next' };
        this.dayLessons.replaceChildren(...lessons.map(({ schedule, roomNumber, status }) => {
            const item = this.document.createElement('li');
            item.className = status;
            if (schedule.roomId === 'anatomy' && status === 'upcoming') {
                item.textContent = '⌒   Brass clip';
                return item;
            }
            item.textContent = `${schedule.startTime} · ${schedule.className} · ${roomNumber} · ${labels[status]}`;
            return item;
        }));
    }

    caption(text) {
        const label = this.document.getElementById('caption');
        if (label && label.textContent !== text) {
            label.hidden = !text;
            label.textContent = text;
        }
    }

    renderRegister(day) {
        const panel = this.document.getElementById('register');
        if (!panel) {
            return;
        }
        panel.hidden = day?.phase !== 'complete' || !day.lessons.some(row => row.mark);
        if (!panel.hidden) {
            this.schedulePanel.hidden = true;
            panel.replaceChildren(...day.lessons.flatMap(({ schedule, mark }, index) => {
                if (!mark) {
                    return [];
                }
                const row = this.document.createElement('a');
                row.href = '?lesson=' + (index + 1);
                const details = this.document.createElement('span');
                const status = mark.margin <= 0 ? 'Late' : 'On time';
                details.textContent = `${(mark.travel / 1000).toFixed(1)} s · ${status} · Retries ${mark.retries}`;
                row.textContent = `${index + 1}. ${schedule.className}`;
                if (schedule.roomId === 'catalogue-room') {
                    row.append(' · Present for Latin');
                }
                row.append(details);
                return [row];
            }));
        }
    }

    renderTiming({ schoolTime, remainingMs, phase, graceLeft, registered }) {
        this.renderSchoolTime(schoolTime);
        if (remainingMs == null) {
            return;
        }
        this.dayCountdown.hidden = phase === 'arrived';
        const urgency = remainingMs === 0 ? 'deadline' :
            remainingMs <= 5000 ? 'critical' : remainingMs <= 10000 ? 'urgent' : 'normal';
        const seconds = Math.ceil(remainingMs / 1000);
        const clock = [Math.floor(seconds / 60), seconds % 60].map(value => String(value).padStart(2, '0')).join(':');
        const label = registered ? 'Attendance recorded' : phase === 'late' ? 'Bell rang' :
            remainingMs === 0 && graceLeft > 0 ? `LATE · ${Math.ceil(graceLeft / 1000)} s to enter` : `Bell in ${clock}`;
        if (this.dayRemaining.textContent !== label) {
            this.dayRemaining.textContent = label;
        }
        if (this.dayCountdown.className !== urgency) {
            this.dayCountdown.className = urgency;
            this.dayUrgency.textContent = { normal: '', urgent: 'Hurry', critical: 'Bell imminent', deadline: '' }[urgency];
        }
        if (this.schedulePanel.dataset.urgency !== urgency) {
            this.schedulePanel.dataset.urgency = urgency;
        }
        const running = String(phase === 'running');
        if (this.schedulePanel.dataset.running !== running) {
            this.schedulePanel.dataset.running = running;
        }
    }

    focusMenu() {
        if (this.optionsOpen) {
            this.controlForm.elements.namedItem('keyboardLayout').focus();
        } else {
            this.optionsButton.focus();
        }
    }

    readControls() {
        const settings = {};
        for (const [name, fallback] of Object.entries(DEFAULT_CONTROL_SETTINGS)) {
            const field = this.controlForm.elements.namedItem(name);
            if (typeof fallback === 'boolean') {
                settings[name] = field.checked;
            } else {
                settings[name] = typeof fallback === 'number' ? field.valueAsNumber : field.value;
            }
        }
        return normalizeControlSettings(settings);
    }

    renderControls(settings) {
        for (const [name, value] of Object.entries(settings)) {
            const field = this.controlForm.elements.namedItem(name);
            if (typeof value === 'boolean') {
                field.checked = value;
            } else {
                field.value = String(value);
            }
        }
        this.document.getElementById('keyboard-speed-value').textContent = `${settings.keyboardLookSpeed}°/s`;
        this.document.getElementById('mouse-sensitivity-value').textContent = `${settings.mouseSensitivity}×`;
        this.document.getElementById('sound-volume-value').textContent = `${Math.round(settings.soundVolume * 100)}%`;
        this.renderInstructions(settings);
    }

    renderControlsStatus(saved) {
        this.document.getElementById('options-status').hidden = saved;
    }

    renderInstructions({ keyboardLayout, keyboardLook, mouseLook, clickToJump }) {
        const { moveLabel, lookLabel } = KEYBOARD_LAYOUTS[keyboardLayout];
        const instructions = [`${moveLabel} to move`];
        const lookInputs = [mouseLook && 'Mouse', keyboardLook && lookLabel].filter(Boolean);
        if (lookInputs.length) {
            instructions.push(`${lookInputs.join(' or ')} to look`);
        }
        instructions.push(clickToJump ? 'Space or left click to jump' : 'Space to jump');
        if (this.hasInteraction) {
            instructions.push('E to interact');
        }
        if (this.supportsViewToggle) {
            instructions.push('V to switch views');
        }
        instructions.push('Escape to pause', this.dayMode ? 'R to retry this class' : 'R to restart');
        this.document.getElementById('instructions').textContent = instructions.join(' · ');
    }

    renderSchoolTime(time) {
        if (time !== null && this.schoolTime.textContent !== time) {
            this.schoolTime.textContent = time;
            this.schoolTime.dateTime = time;
            const [hour, minute] = time.split(':').map(Number);
            this.hourHand.style.transform = `rotate(${hour % 12 * 30 + minute / 2}deg)`;
            this.minuteHand.style.transform = `rotate(${minute * 6}deg)`;
        }
    }

    renderView(debugView, running) {
        this.viewStatus.hidden = !this.supportsViewToggle || !running || (this.dayMode && !debugView);
        this.viewToggle.hidden = !this.supportsViewToggle;
        if (this.supportsViewToggle) {
            const label = debugView ? 'Return to solid view' : 'Show collision outlines';
            this.viewStatus.textContent = `V · ${label}`;
            this.viewToggle.textContent = label;
        }
    }

    renderObjective(instruction) {
        this.objective.hidden = !instruction;
        if (this.objective.textContent !== instruction) {
            this.objective.textContent = instruction;
        }
    }
}
