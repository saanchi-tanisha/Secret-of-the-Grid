(()=>{
    const TOTAL_SWITCHES=6;

    let switches=new Array(TOTAL_SWITCHES).fill(false);
    let moves=0;
    let solved=false;
    let soundEnabled=true;
    let audioCtx=null;

    const rackE1=document.getElementById("breaker-rack");
    const moveCountE1=document.getElementById("move-count");
    const torquePctEl=document.getElementById("torque-pct");
    const torqueFillEl=document.getElementById("torque-fill");
    const sysLogEl=document.getElementById("sys-log");
    const resetBtn=document.getElementById("reset-btn");
    const solveBanner=document.getElementById("solve-banner");
    const audioToggleBtn=document.getElementById("audio-toggle");

    function playRelaySound(isComplete=false){
        if(!soundEnabled) return;
        if(!audioCtx){
            audioCtx=new(window.AudioContext||window.webkitAudioContext)();
        }
        const now=audioCtx.currentTime;
        const osc=audioCtx.createOscillator;
        const gain=audioCtx.createGain();

        if(isComplete){
            osc.type="triangle";
            osc.frequency.setValueAtTime(220,now);
            osc.frequency.exponentialRampToValueAtTime(650,now+0.35);
            gain.gain.setValueAtTime(0.18,now);
            gain.gain.exponentialRampToValueAtTime(0.001, now+0.4);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now);
            osc.stop(now+0.4);
        } else{
            osc.type="square";
            osc.frequency.setValueAtTime(115,now);
            osc.frequency.exponentialRampToValueAtTime(42,now+0.07);
            gain.gain.setValueAtTime(0.14,now);
            gain.gain.exponentialRampToValueAtTime(0.001, now+0.08);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now);
            osc.stop(now+0.08);
        }
    }

    function appendLog(message, type=""){
        const line= document.createElement("div");
        if(type) line.className=type;
        const stamp= new Date().toTimeString().split(" ")[0];
        line.textContent= `[${stamp}]${message};`
        sysLogEl.appendChild(line);
        sysLogEl.scrollTop=sysLogEl.scrollHeight;
    }
    function applyToggle(index){
        const left=(index-1 + TOTAL_SWITCHES)%TOTAL_SWITCHES;
        const right=(index+1) % TOTAL_SWITCHES;
        switches[left]=!switches[left];
        switches[index]=!switches[index];
        switches[right]=!switches[right];
    }
    function scrambleSwitches(){
        switches.fill(true);
        for(let i=0; i<3;i++){
            const randIdx=Math.floor(Math.random()*TOTAL_SWITCHES);
            applyToggle(randIdx);
        }
        if(switches.every(Boolean)){
            applyToggle(0);
        }
        moves=0;
        solved=false;
        solveBanner.classList.add("hidden");
        appendLog("SWITCHES SCRAMBLED.", "log-warn");
        render();
    }
    function handleBreakerClick(index){
        if(solved) return;

        applyToggle(index);
        moves+=1;
        playRelaySound(false);
        appendLog(`SW_0${index + 1} FLIPPED -> NEIGHBORS TOGGLED.`);

        if(switches.every(Boolean)){
            solved=true;
            playRelaySound(true);
            localStorage.setItem("vault4_clue","TORQUE-77");
            localStorage.setItem("vault4_solved","true");
            solveBanner.classList.remove("hidden");
            appendLog(`VAULT 4 UNLOCKED IN ${moves} MOVES.`, "log-ok");
            appendLog("Clue #4 SAVED:[TORQUE-77]","log-ok");
        }
        render();
    }
    function render() {
        rackEl.innerHTML = "";
    let onlineCount = 0;

    switches.forEach((isOn, idx) => {
      if (isOn) onlineCount += 1;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `breaker-unit ${isOn ? "active" : ""}`;
      btn.setAttribute("aria-pressed", String(isOn));
      btn.innerHTML = `
        <span class="breaker-id">SW_0${idx + 1}</span>
        <div class="switch-housing">
          <div class="switch-lever"></div>
        </div>
        <span class="breaker-state">${isOn ? "ON" : "OFF [0]"}</span>
      `;
      btn.addEventListener("click", () => handleBreakerClick(idx));
      rackEl.appendChild(btn);
    });

    moveCountEl.textContent = String(moves).padStart(2, "0");
    const pct = Math.round((onlineCount / TOTAL_SWITCHES) * 100);
    torquePctEl.textContent = `${pct}%`;
    torqueFillEl.style.width = `${pct}%`;
  }

  resetBtn.addEventListener("click", () => {
    playRelaySound(false);
    scrambleSwitches();
  });

  audioToggleBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    audioToggleBtn.textContent = `SFX: ${soundEnabled ? "ON" : "OFF"}`;
  });

  scrambleSwitches();
})();
