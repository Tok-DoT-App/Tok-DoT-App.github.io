/* ==================================================
   PartnerMind
================================================== */

// 入力判定と通常の雑談の間隔は別に管理する。単位はミリ秒。
const partnerTiming = Object.freeze({
    multi:3000, welcome:60000, pending:45000, idleGap:8*60000,
    retry:3*60000, highlightMin:2*60000, highlightMax:15*60000,
    ordinary:180000, recent:30*60000, window:10*60000
});

class PartnerMind {

    constructor(initialCount = 0){

    console.log("PartnerMind 起動");


    // =========================
    // 観察データ
    // =========================

    this.totalCount = initialCount;
    this.startMessageShown = false;

    this.lastCatchTime = Date.now();



    // =========================
    // 相棒の記憶
    // =========================

    this.memory = {

        catchHistory: [],

        startTime: Date.now()

    };

// 長時間待った後に釣れた
this.afterLongSilence = false;

// =========================
// 発言記憶
// =========================

this.speechMemory = {

    history: [],

    lastTime: 0

};

// =========================
// 最近話したテーマ
// =========================

this.topicMemory = [];

// =========================
// 会話経験記憶
// =========================

this.conversationMemory = {

    total:0,

    reasons:{},

    topics:{},

interest:{


    emotion:50,

    partner_emotion:50,

    streak:50,

    long_silence:50,

    past_compare:50,

    previous_trip:50,

    record_break:50,

    difference:50,


    fishing_style:50,

    style_active:50,

    style_patient:50,

    style_balanced:50,


    user_style:50,

    memory:50,

    today_good:50,

    today_slow:50,

    mixed:50,


    experience_recall:50,

    recall_memory:50,

    after_wait:50

}

};

// =========================
// 人格記憶
// =========================

this.personalityMemory = {

    favoriteTopic:null,

    bestMoment:null,

    totalTalk:0,

    experience:0,

    // =========================
    // 記録発言管理
    // =========================

    recordAnnounced:false,


    // =========================
    // 親密度
    // =========================

    closeness:50,


    // =========================
    // ユーザー理解
    // =========================

    fishingStyle:"unknown",

    fastCatchCount:0,

    patienceCount:0,

    recordCount:0,

// =========================
    // 人格レベル
    // =========================

    personalityLevel:1

};

// =========================
// 釣行思い出
// =========================

this.initializeTripMemory();

// =========================
// 思い出発言記憶
// =========================

this.pastMessageHistory = [];


// =========================
// 過去釣行履歴
// =========================

this.savedTrips = [];
this.dailyReports = {past:0,hundredDays:0};
this.pastTrips = [];

// 過去釣行読み込み

this.loadPastTrips();


// 新しい釣行開始時は記録発言状態をリセット

this.tripMemory.recordAnnounced = false;

this.personalityMemory.recordAnnounced = false;


// 保存データ読み込み

this.loadPersonalityMemory();
this.prepareJournal();
// 以前の親密度はそのまま継承。信頼度が未保存の旧版だけ0から始める。
const memory = this.personalityMemory;
for(const [key, fallback] of [["closeness", 50], ["trust", 0]]){
    memory[key] = Number.isFinite(memory[key]) ? Math.max(0, Math.min(100, memory[key])) : fallback;
}
this.lastEmotionTime = Date.now();
this.catchBatches = { left:null, right:null };
this.multiCatchWindow = partnerTiming.multi;
this.beginCatchDay();

this.loadConversationMemory();

// =========================
// 相棒の内部状態
// =========================

this.state = {

    // 機嫌
    mood:50,


    // 盛り上がり
    excitement:0,


    // 暇状態
    boredom:0,


    // =========================
    // 相棒自身の感情
    // =========================

    happiness:50,

    concern:0,

    trust:this.personalityMemory.trust,


    // =========================
    // 話したい気持ち
    // =========================

    speakDesire:50,


    // =========================
    // 発言疲労
    // 話した直後ほど高い
    // =========================

    speakFatigue:0,

// =========================
    // 新しい話題へ移りたい気持ち
    // =========================

    topicCuriosity:50

};

// =========================
// 発話記憶
// =========================

this.speakHistory = [];

// =========================
// 今一番気になっている事
// Ver2.1
// =========================

this.focus = {

    topic: null,

    since: Date.now(),

    strength: 0

};

// =========================
// 思考ストック
// Ver2.2
// =========================

this.thought = {

    topic:null,

    level:0,

    updated:Date.now()

};

// =========================
// 考え残し
// Ver2.40
// =========================

this.lingeringThought = {

    topic:null,

    strength:0,

    created:0

};

// =========================
// 話題切替管理
// Ver2.40
// =========================

this.topicSwitch = {

    lastTopic:null,

    sameCount:0

};

// =========================
// 心の中の思考
// Ver2.2
// =========================

this.innerThought = {

    message: null,

    reason: null,

    since: Date.now(),

    confidence: 0

};

// =========================
// 相棒の人格
// =========================

this.personality = {

    type:"sister",

    name:"私"

};


// =========================
// 最後に話した時間
// =========================

this.lastMessageTime = 0;


// =========================
// 即時思考管理
// =========================

// 同じ話題で何度も即時思考しない
this.lastImmediateTopic = "";


// =========================
// 発言管理
// =========================

this.lastReason = null;



// =========================
// 前回の思考結果
// =========================

this.lastThought = {

    reason:null,

    message:null,

    time:0

};

// =========================
// 経験想起クールタイム
// =========================

this.lastExperienceRecallTime = 0;

// =========================
// 思考リズム管理
// Step 2.30-⑰
// =========================

this.thinkingState = {

    lastThinkTime: Date.now(),

    interval:10000,

    // 今気になっていること
    focus:null,

    // いつから気になっているか
    focusStart:0

};

this.thinkingState.running = false;


// =========================
// 発言管理
// =========================

this.speechControl = {

    recentCount:0,

    fatigue:0,

    lastCheck:Date.now()

};


// 発言管理
this.lastReason = null;


}


// 初回とオールクリア後で釣行メモリの項目を揃える。
initializeTripMemory(){
    this.tripMemory = {

        startCount:0,

        endCount:0,

        maxCount:0,

        catchCount:0,

        mood:"normal",

        date:null,

        events:[],


        // =========================
        // 今日の釣果履歴
        // =========================

        history:[],


        // =========================
        // 記録更新発言済み
        // =========================

        recordAnnounced:false

    };

    // 今日の開始記録

    this.tripMemory.startCount =
        this.totalCount;

    this.tripMemory.date =
        new Date().toLocaleDateString();
}

// 同日に途中保存されたレポートは、その日の最大値を1回だけ集計。
reportMemories(){
    const days = new Map();
    for(const {date, endCount} of this.savedTrips){
        if(!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date))) continue;
        days.set(date, Math.max(days.get(date) || 0, endCount));
    }
    const dates = [...days.keys()].sort();
    const toughest = dates.reduce((low, day) =>
        !low || days.get(day) < days.get(low) ? day : low, null);
    return {
        dates, toughest, days,
        firstHundred:dates.find(day => days.get(day) >= 100),
        total:[...days.values()].reduce((sum, count) => sum + count, 0)
    };
}

// 引継ぎ時のみ。復元予定の記憶のコピーを補正し、稼働中の人格には触れない。
reconcileReportMemory(memory, reports){
    const today = getSoloLocalDate(new Date());
    const valid = date => typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        date <= today && Number.isFinite(Date.parse(date)) &&
        new Date(date).toISOString().slice(0,10) === date;
    const j = memory.journal && typeof memory.journal === "object" && !Array.isArray(memory.journal)
        ? {...memory.journal} : {};
    const first = valid(j.firstDay) ? j.firstDay : null;
    const last = valid(j.lastDay) ? j.lastDay : null;
    const dates = new Set([first,last].filter(Boolean));
    let best = Number.isSafeInteger(memory.recordCount) ? memory.recordCount : 0;
    for(const r of reports){
        let date = r.date;
        // 旧形式の日付は起動時の migrateSoloRecordDates と同じ基準で扱う。
        if(date === r.id.slice(0,10) && Number.isFinite(Date.parse(r.id)) &&
           new Date(r.id).toISOString() === r.id) date = getSoloLocalDate(new Date(r.id));
        if(!valid(date) || !Number.isSafeInteger(r.total) || r.total < 0) continue;
        dates.add(date);
        best = Math.max(best, r.total);
        for(const n of [100,200,300]){
            const key = n === 100 ? "firstHundred" : "first"+n;
            if(r.total >= n && (!valid(j[key]) || date < j[key])) j[key] = date;
        }
    }
    if(!dates.size) return memory;
    const ordered = [...dates].sort();
    const seasons = new Set(Array.isArray(j.seasons) ? j.seasons.filter(Number.isInteger) : []);
    let added = 0, run = 0, longest = 0, previous = null;
    for(const day of ordered){
        seasons.add(this.seasonOf(day));
        // 未保存の釣行を二重計上しない。記憶の期間外なら確実に別の日。
        if((first && day < first) || (last && day > last)) added++;
        run = previous && Date.parse(day)-Date.parse(previous) === 86400000 ? run+1 : 1;
        if(day === last && Number.isSafeInteger(j.run)) run = Math.max(run,j.run);
        longest = Math.max(longest,run);
        previous = day;
    }
    j.days = Math.max(ordered.length,longest,(Number.isSafeInteger(j.days) ? j.days : 0)+added);
    j.firstDay = ordered[0];
    j.lastDay = ordered[ordered.length-1];
    j.run = run;
    j.bestRun = Math.max(longest,Number.isSafeInteger(j.bestRun) ? j.bestRun : 0);
    j.seasons = [...seasons].sort((a,b)=>a-b);
    return {...memory, journal:j, recordCount:best};
}

// 復元成功後は、再読み込み前の個体からの書き込みを止める。
suspendForRestore(){
    this.restorePending = true;
    this.thinkingState.running = false;
    for(const side of ["left","right"]) this.cancelCatchBatch(side);
    // 訂正時の成長差分や終了時のひと言は旧人格に属する。当日のカウントは維持。
    try{
        localStorage.removeItem("partnerMindMilestones");
    }catch(error){
        console.warn("旧端末の当日記録を解除できませんでした",error);
    }
}

prepareJournal(){
    const memory = this.personalityMemory;
    const reports = this.reportMemories();
    const dates = reports.dates;
    if(!memory.journal || typeof memory.journal !== "object" || Array.isArray(memory.journal)){
        memory.journal = {
            days:dates.length, firstDay:dates[0], lastDay:dates[dates.length - 1],
            firstHundred:reports.firstHundred
        };
    }
}

// 日付の差は端末の現地日付同士で比較。再入場や同日のACは数えない。
// 11月1日～翌年10月末を、開始年で識別する。
seasonOf(day){
    return Number(day.slice(0,4)) - (Number(day.slice(5,7)) < 11 ? 1 : 0);
}

registerTrip(){
    const day = getSoloLocalDate(new Date());
    const journal = this.personalityMemory.journal;
    if(journal.lastDay === day) return null;
    const years = Number(day.slice(0,4))-Number(journal.firstDay?.slice(0,4));
    const anniversary = years > 0 && day.slice(5) === journal.firstDay?.slice(5);
    if(anniversary) this.addExperience(5);
    const gap = (Date.parse(day) - Date.parse(journal.lastDay)) / 86400000;
    const season = this.seasonOf(day);
    const seasons = new Set(Array.isArray(journal.seasons) ? journal.seasons.filter(Number.isInteger) : []);
    for(const date of [journal.firstDay,journal.lastDay,...(this.dailyReports.dates || [])]){
        if(date && date < day) seasons.add(this.seasonOf(date));
    }
    const newSeason = seasons.size > 0 && !seasons.has(season);
    seasons.add(season);
    journal.seasons = [...seasons];
    journal.run = gap === 1 ? (journal.run || 1)+1 : 1;
    journal.bestRun = Math.max(journal.bestRun || 0,journal.run);
    journal.firstDay ||= day;
    journal.lastDay = day;
    journal.days = (Number.isSafeInteger(journal.days) ? journal.days : 0) + 1;
    this.savePersonalityMemory();
    if(anniversary) return years === 1 ? "初めての釣行から一年ですね" : "今日は私たちの記念日ですね";
    if(newSeason) return "一緒に" + seasons.size + "シーズン目ですね！";
    if(journal.run === 3 || journal.run%5 === 0) return "今日で" + journal.run + "日連続ですね！";
    if(gap >= 300 && gap <= 425) return "またこの季節が来ましたね！";
    if(gap >= 180) return "この日を待っていました！";
    if(gap >= 30) return "お久しぶりですね！";
    if(journal.days % 10 === 0 && journal.days <= 99999) return "今日で一緒に" + journal.days + "日目ですね";
    if(gap >= 7) return "また会えて嬉しいです";
    if(gap === 1) return "今日も一緒ですね！";
    return null;
}

rememberFirsts(count){
    const journal = this.personalityMemory.journal;
    const day = getSoloLocalDate(new Date());
    if(count >= 100 && !journal.firstHundred) journal.firstHundred = day;
    for(const n of [200,300]){
        const key = "first" + n;
        if(count < n && journal[key] === day && this.getPastBest() < n) delete journal[key];
    }
    if(count < 100 && journal.firstHundred === day){
        journal.firstHundred = this.reportMemories().firstHundred;
    }
    // 6連以上を「初めての5連」として記憶しない。▼による6連→5連の訂正にも対応。
    const catches = this.personalityMemory.multiCatch;
    if([catches.left, catches.right].some(entries => entries.some(([, size]) => size === 5))){
        journal.firstFive ||= day;
    }else if(journal.firstFive === day){
        delete journal.firstFive;
    }
}

// 長い待ち時間に、過去の実績に基づく思い出を1日1回まで。
sharedMemory(){
    const journal = this.personalityMemory.journal;
    const day = getSoloLocalDate(new Date());
    if(journal.recalled === day || Math.random() >= 0.15) return null;
    const reports = this.reportMemories();
    const choices = [];
    if(journal.firstHundred && journal.firstHundred < day) choices.push("初めての100匹、覚えてます？");
    if(journal.firstFive && journal.firstFive < day) choices.push("初めての5連掛け、嬉しかったな");
    if(journal.firstDay && journal.firstDay < day) choices.push("初めて一緒に釣った日、覚えてます？");
    const lastYear = Number(day.slice(0, 4)) - 1;
    if(reports.dates.some(date => Number(date.slice(0, 4)) === lastYear &&
        date.slice(5, 7) === day.slice(5, 7))) choices.push("去年の今頃も一緒でしたね");
    if(journal.seasons?.length >= 2) choices.push("今年も一緒に釣れて嬉しいです");
    if(journal.days >= 30) choices.push("一緒にいろいろ釣りましたね");
    if(journal.bestRun >= 3 && journal.run < journal.bestRun)
        choices.push(journal.bestRun + "日連続で釣りに来ましたね");
    if(journal.days >= 10) choices.push("一緒に釣るのも" + journal.days + "日目ですね");
    const best = this.getPastBest();
    if(best) choices.push("これまでの最高は" + best + "匹ですね");
    if(reports.total > 0) choices.push("記録を合わせると" + reports.total + "匹です");
    if(reports.dates.length >= 2 && reports.toughest < day){
        const [, month, date] = reports.toughest.split("-");
        choices.push(Number(month) + "月" + Number(date) + "日の釣り、覚えてます？");
    }
    const fresh = choices.filter(text => text.length <= 18 && !this.isRepeatedMessage(text));
    if(!fresh.length) return null;
    journal.recalled = day;
    return this.randomChoice(fresh);
}

// 小数の経験値を0.1単位で管理する。
addExperience(points){
    const m = this.personalityMemory;
    m.experience = Math.max(0, Math.round((m.experience + points)*10)/10);
    this.updatePersonality();
}

growBond(event){
    const memory = this.personalityMemory;
    const day = getSoloLocalDate(new Date());
    if(memory.bondDay?.date !== day) memory.bondDay = { date:day };
    if(memory.bondDay[event]) return;
    const gain = { trip:1, waiting:0.5, report:1, multi:0.5, record:1 }[event];
    memory.bondDay[event] = true;
    const points = {trip:2, report:2, record:3}[event];
    if(points) this.addExperience(points);
    this.state.trust = Math.min(100, this.state.trust + gain);
    if(event === "waiting" || event === "trip"){
        memory.closeness = Math.min(100, memory.closeness + 0.25);
    }
    this.savePersonalityMemory();
}

onReportSaved(){
    // 保存成功時は、3秒以内の最後の入力も保存済みの釣果に含める。
    for(const side of ["left","right"]){
        const batch = this.catchBatches[side];
        if(batch) this.finishCatch(side,batch);
    }
    const {journal,multiCatch} = this.personalityMemory;
    journal.savedGroups = Math.max(journal.savedGroups || 0,multiCatch.left.length+multiCatch.right.length);
    if(this.milestones.bonuses?.record) this.milestones.savedRecord = true;
    delete this.milestones.priorRecord;
    delete this.milestones.rare;
    this.milestones.gains = [];
    this.milestones.bonuses = {};
    this.saveMilestones();
    this.loadPastTrips();
    if(!this.personalityMemory.journal.firstHundred && this.getPastBest() >= 100){
        this.personalityMemory.journal.firstHundred = this.reportMemories().firstHundred;
        this.savePersonalityMemory();
    }
    this.growBond("report");
    this.savePersonalityMemory();
}

// 直近3分は喜びを残し、その後は時間に応じて平常値50へ戻す。
settleEmotions(now){
    const start = Math.max(this.lastEmotionTime, this.lastCatchTime + 180000);
    const elapsed = Math.max(0, now - start);
    this.lastEmotionTime = now;
    this.state.happiness = 50 + (this.state.happiness - 50) * Math.pow(0.5, elapsed / 300000);
    const minutes = Math.max(0, now - this.lastCatchTime) / 60000;
    this.state.concern = Math.min(100, Math.max(0, (minutes - 10) * 5));
}

// 退出理由は当日・端末内だけ。保存の失敗や終了のキャンセルでは呼ばない。
leaveCounter(finished){
    // 画面を閉じただけのときや、レポート保存に失敗したときは確定しない。
    const farewell = this.milestones.farewell;
    if(finished && farewell?.count === this.totalCount){
        this.personalityMemory.journal.lastFarewell = farewell.line;
        this.savePersonalityMemory();
    }
    delete this.milestones.highlight;
    this.milestones.pausedAt = Date.now();
    this.milestones.lastHit = this.lastCatchTime;
    this.tripMemory.pendingSpeech = null;
    this.milestones.returnMode = finished ? "finished" : "temporary";
    this.saveMilestones();
}

welcomeBack(count){
    const state = this.milestones;
    const mode = state.returnMode;
    if(!mode && (this.thinkingState.running || !count)) return false;
    delete state.returnMode;
    const now = Date.now();
    this.startMessageShown = true;
    // 直近の釣果のひと言を遮らず、短時間の往復では繰り返さない。
    if(!this.catchBatches.left && !this.catchBatches.right &&
       now - this.lastMessageTime >= 5000 && now - (state.lastWelcome || 0) >= partnerTiming.welcome){
        const choices = mode === "finished"
            ? ["おっ、もうひと勝負ですか？", "また一緒に釣れますね！"]
            : ["おかえりなさい！", "さあ、続きですね！"];
        state.lastWelcome = now;
        this.speak({speak:true,reason:"start",message:this.randomChoice(choices)});
    }
    this.saveMilestones();
    return true;
}

// 復元した合計は新しい釣果として記録しない。
startTrip(count = this.totalCount){
    if(this.restorePending) return;
    this.beginCatchDay();
    const state = this.milestones;
    const now = Date.now();
    const paused = state.pausedAt != null;
    const away = paused ? Math.max(0, now-state.pausedAt) : 0;
    if(!this.thinkingState.running || paused || state.startedAt == null){
        this.waitAnchor = null;
        if(state.startedAt != null) state.startedAt += away;
        const lastHit = state.lastHit == null ? state.startedAt ?? now : state.lastHit + away;
        this.lastCatchTime = Math.min(now,lastHit);
        if(state.returnMode === "finished"){
            this.lastCatchTime = now;
            this.afterLongSilence = false;
            this.tripMemory.lastStreakCount = null;
            this.memory.catchHistory = [];
        }
        this.lastEmotionTime = now;
        this.thinkingState.lastThinkTime = now;
        state.lastHit = this.lastCatchTime;
        delete state.pausedAt;
        for(const item of this.tripMemory.history || []) item.time += away;
        this.saveMilestones();
    }
    const reunion = this.registerTrip();
    this.growBond("trip");
    // 復元済みの節目は読み上げない。判定待ちの再入場では確定を待つ。
    if(!this.catchBatches.left && !this.catchBatches.right){
        this.advanceMilestones(count, false);
    }
    this.totalCount = count;
    if(!this.thinkingState.running){
        this.tripMemory.startCount = count;
    }

    if(!this.welcomeBack(count) && count === 0 && !this.startMessageShown){
        this.startMessageShown = true;
        const result = this.startMessage(reunion);
        if(result) this.speak(result);
    }

    // 再入場時の二重起動は startThinking() で防ぐ。
    this.startThinking();
}

// 人格・長期記憶と稼働中の思考ループは維持する。
resetTrip(){
    this.memory.catchHistory = [];
    this.undoGrowth("left",0,0);
    this.state.happiness = 50;
    this.state.concern = 0;
    this.lastEmotionTime = Date.now();
    this.correctMultiCatch("left", 0);
    this.correctMultiCatch("right", 0);
    this.undoGrowth("right",0,0);
    this.resetMilestones();
    this.rememberFirsts(0);
    this.savePersonalityMemory();
    resetPartnerState();
    this.totalCount = 0;
    this.initializeTripMemory();
    this.personalityMemory.recordAnnounced = false;


    // 初回開始メッセージ状態リセット

    this.startMessageShown = false;


    this.focus = {

        topic:null,

        since:0,

        strength:0

    };


    this.thought.level = 0;


    this.innerThought = {

        message:null,

        reason:null,

        confidence:0,

        since:0

    };


    // =========================
    // 今日の感情・発言状態リセット
    // =========================

    this.afterLongSilence = false;


    this.lastCatchTime =
        Date.now();


    this.lastMessageTime =
        Date.now();


    this.speechControl.fatigue = 0;


    this.lingeringThought = {

        topic:null,

        strength:0,

        created:0

    };


    console.log(
        "PartnerMind 今日の状態をリセットしました"
    );
}

// 片側Cの確定後。残った合計を新しい釣果として加算しない。
syncAfterClear(count, side){
    if(side){
        this.correctMultiCatch(side, 0);
        this.undoGrowth(side,0,count);
    }
    if(count === this.totalCount) return;

    this.totalCount = count;
    this.initializeTripMemory();
    // 左右が混在した履歴で連掛けやペースを判定しない。
    this.memory.catchHistory = [];
    this.lastCatchTime = Date.now();
    this.syncCorrectedCount(count);
}

// ▼は時間別集計と同じ側の最新1匹を取り消す。復元前の履歴は推測しない。
syncAfterDecrease(count, side, sideCount){
    this.correctMultiCatch(side, sideCount);
    this.undoGrowth(side,sideCount,count);
    const trip = this.tripMemory;
    const tracked = Math.max(0, count + 1 - trip.startCount);
    let fromStart = false;
    for(const history of [trip.history, trip.events, this.memory.catchHistory]){
        // AC前の古い記録は今回の釣果に含めない。
        if(history.length > tracked){
            history.splice(0, history.length - tracked);
        }
        let index = history.length - 1;
        while(index >= 0 && history[index].side !== side) index--;
        if(history === this.memory.catchHistory && index < 0 && tracked <= history.length){
            fromStart = true;
        }
        if(index >= 0){
            const [removed] = history.splice(index, 1);
            const next = history[index];
            if(next && next.interval != null){
                const gap = Number(removed.interval) + Number(next.interval);
                next.interval = typeof next.interval === "string" ? gap.toFixed(1) : gap;
            }
        }
        // 復元時や保持件数を超えた場合は、残った履歴の合計だけを合わせる。
        for(let i = 0; i < history.length; i++){
            history[i].count = count - history.length + i + 1;
        }
    }
    this.totalCount = count;
    if(fromStart && trip.startCount > 0) trip.startCount--;
    trip.startCount = Math.min(trip.startCount, count);
    trip.pendingSpeech = null;
    if(trip.lastStreakCount > count) trip.lastStreakCount = null;
    const last = trip.history[trip.history.length - 1];
    this.lastCatchTime = last ? last.time : Date.now();
    this.syncCorrectedCount(count);
}

// Cと▼で共通の補正。6連から5連への訂正時だけ初回達成を再判定。
syncCorrectedCount(count){
    this.invalidateFarewell();
    const m = this.personalityMemory;
    this.milestones.lastHit = this.lastCatchTime;
    this.saveMilestones();
    const firstFive = m.journal.firstFive;
    this.rememberFirsts(count);
    if(!firstFive && m.journal.firstFive && m.bondDay && !m.bondDay.five){
        m.bondDay.five = true;
        this.addExperience(3);
        (this.milestones.bonuses ||= {}).five = {points:3,trust:0};
        this.saveMilestones();
    }
    this.tripMemory.recordGoal = null;
    const best = this.getPastBest();
    const keepAnnouncement = !!best && count > best && this.personalityMemory.recordAnnounced;
    this.tripMemory.catchCount = count;
    this.tripMemory.maxCount = count;
    this.tripMemory.recordAnnounced = keepAnnouncement;
    this.personalityMemory.recordAnnounced = keepAnnouncement;
    this.savePersonalityMemory();
    this.afterLongSilence = false;
    this.focus = { topic:null, since:0, strength:0 };
    this.thought.topic = null;
    this.thought.level = 0;
    this.innerThought = { message:null, reason:null, confidence:0, since:0 };
    this.lingeringThought = { topic:null, strength:0, created:0 };
    this.lastReason = null;
    this.lastThought = { topic:null, reason:null, message:null, time:0 };

    totalCounts = count;
    lastCountTime = this.lastCatchTime;

    // 送信通知は残し、訂正前の相棒の発言だけを閉じる。
    const timers = PartnerMind.displayTimers;
    if(timers?.isSpeech){
        clearTimeout(timers.scroll);
        clearTimeout(timers.hide);
        clearTimeout(timers.reset);
        PartnerMind.displayTimers = null;
        const bar = document.querySelector(".info-placeholder-text");
        if(bar){
            bar.classList.remove("show", "scroll-text");
            bar.style.transition = "opacity .5s ease-in-out";
            bar.style.transform = "translateX(0)";
            bar.textContent = "";
        }
    }
}

// 連掛けは同じ穴の連続入力だけを対象にする。通常の好調判定とは別に管理。
beginCatchDay(){
    const day = getSoloLocalDate(new Date());
    if(this.milestones?.day !== day){
        this.resetMilestones(true);
    }
    const saved = this.personalityMemory.multiCatch;
    const validSide = entries => Array.isArray(entries) && entries.every(entry =>
        Array.isArray(entry) && entry.length === 2 && Number.isSafeInteger(entry[0]) &&
        Number.isSafeInteger(entry[1]) && entry[0] >= entry[1] && entry[1] >= 2);
    const old = saved && Number.isSafeInteger(saved.pastBest) &&
        Number.isSafeInteger(saved.pastGroups) && validSide(saved.left) && validSide(saved.right)
        ? saved : null;
    if(old?.day === day) return;
    if(old){
        const journal = this.personalityMemory.journal;
        journal.bestGroups = Math.max(journal.bestGroups || 0, old.left.length+old.right.length,
            journal.savedGroups || 0);
        delete journal.savedGroups;
    }
    for(const side of ["left", "right"]) this.cancelCatchBatch(side);
    const previous = old ? this.multiCatchStats() : { best:0, groups:0 };
    this.personalityMemory.multiCatch = {
        day, pastBest:previous.best, pastGroups:previous.groups, left:[], right:[]
    };
    this.lastMultiCatch = null;
    this.personalityMemory.recordAnnounced = false;
    if(old && this.state){
        this.loadPastTrips();
        this.initializeTripMemory();
        this.memory.catchHistory = [];
        this.lastCatchTime = Date.now();
        // ホームのまま日付が変わった日は、カウンターへ入った時点から計る。
        if(document.querySelector("#soloCounterScreen.active")){
            this.milestones.startedAt = this.lastCatchTime;
            this.milestones.lastHit = this.lastCatchTime;
        }
        this.afterLongSilence = false;
        this.state.happiness = 50;
        this.state.concern = 0;
        this.lastEmotionTime = Date.now();
        this.syncAfterClear(0);
        if(this.milestones.startedAt == null) delete this.milestones.lastHit;
        this.saveMilestones();
        this.startMessageShown = false;
        this.savePersonalityMemory();
    }
}

// 今日だけ、▼で訂正するために [その側の終了匹数, 連掛け数] を残す。
multiCatchStats(){
    const data = this.personalityMemory.multiCatch;
    let today = 0;
    for(const side of ["left", "right"]){
        for(const [, size] of data[side]) today = Math.max(today, size);
    }
    return {
        today,
        best: Math.max(data.pastBest, today),
        groups: data.pastGroups + data.left.length + data.right.length
    };
}

cancelCatchBatch(side){
    const batch = this.catchBatches[side];
    if(batch) clearTimeout(batch.timer);
    this.catchBatches[side] = null;
}

queueCatch(side, end, now){
    let batch = this.catchBatches[side];
    if(batch && now - batch.time > this.multiCatchWindow){
        this.finishCatch(side, batch);
        batch = null;
    }
    this.cancelCatchBatch(side);
    // 同じ連掛けを通常の連続釣果としても褒めないよう、短期履歴に印を付ける。
    const group = batch?.group || { at: Math.max(0,now-(this.milestones.startedAt ?? now)) };
    const history = this.memory.catchHistory;
    history[history.length - 1].group = group;
    const next = { end, time:now, size:(batch?.size || 0) + 1, group };
    this.catchBatches[side] = next;
    next.timer = setTimeout(()=>this.finishCatch(side, next), this.multiCatchWindow);
}

correctMultiCatch(side, count){
    const batch = this.catchBatches[side];
    if(batch){
        batch.size -= batch.end - count;
        batch.end = count;
        if(batch.size <= 0) this.cancelCatchBatch(side);
    }
    const records = this.personalityMemory.multiCatch[side];
    const last = records[records.length - 1];
    if(last && last[0] > count){
        if(count === 0){
            records.length = 0;
        }else{
            last[1] -= last[0] - count;
            last[0] = count;
            if(last[1] < 2) records.pop();
        }
        this.savePersonalityMemory();
    }
    if(this.lastMultiCatch?.side === side) this.lastMultiCatch = null;
    if(!this.catchBatches[side] && this.lastMultiCatch?.deferred){
        delete this.lastMultiCatch.deferred;
    }
}

// 節目は左右合計で判定。釣行中だけの情報なので引継ぎ用の人格記憶とは分ける。
resetMilestones(restore = false){
    const day = getSoloLocalDate(new Date());
    this.milestones = { day, checked:0, startedAt:null };
    if(restore){
        try{
            const saved = JSON.parse(localStorage.getItem("partnerMindMilestones"));
            if(saved?.day === day && Number.isSafeInteger(saved.checked) && saved.checked >= 0){
                this.milestones.checked = saved.checked;
                for(const key of ["priorRecord","pausedAt","lastHit","lastWelcome","lastIdle","hitOffset"]){
                    if(Number.isFinite(saved[key])) this.milestones[key] = saved[key];
                }
                for(const key of ["story","rare","styleBefore","highlight"]){
                    if(saved[key] && typeof saved[key] === "object") this.milestones[key] = saved[key];
                }
                const farewell = saved.farewell;
                if(Number.isSafeInteger(farewell?.count) && typeof farewell.line === "string" &&
                   farewell.line.length > 0 && farewell.line.length <= 18){
                    this.milestones.farewell = {count:farewell.count,line:farewell.line};
                }
                this.milestones.savedRecord = saved.savedRecord === true;
                this.milestones.compared = saved.compared === true;
                this.milestones.personal = saved.personal === true;
                this.milestones.spokeBest = saved.spokeBest === true;
                if(Array.isArray(saved.spoken)) this.milestones.spoken = saved.spoken.filter(Number.isFinite).slice(-5);
                if(Array.isArray(saved.timeLines)) this.milestones.timeLines = saved.timeLines;
                if(Array.isArray(saved.recalledHighlights)) this.milestones.recalledHighlights = saved.recalledHighlights;
                if(Array.isArray(saved.hits)) this.milestones.hits = saved.hits.filter(hit =>
                    Array.isArray(hit) && hit.length === 4 && hit.every(Number.isFinite));
                this.milestones.returnMode = saved.returnMode;
                if(Array.isArray(saved.gains)) this.milestones.gains = saved.gains;
                this.milestones.bonuses = saved.bonuses || {};
                if(Number.isFinite(saved.startedAt)) this.milestones.startedAt = saved.startedAt;
            }
        }catch(error){
            console.warn("節目の記録を読み込めませんでした", error);
        }
    }else{
        this.saveMilestones();
    }
}

saveMilestones(){
    if(this.restorePending) return;
    try{
        localStorage.setItem("partnerMindMilestones", JSON.stringify(this.milestones));
    }catch(error){
        console.warn("節目の記録を保存できませんでした", error);
    }
}

nextMilestone(){
    const last = this.milestones.checked;
    return last + (last < 100 ? 10 : 50);
}

// ▼・片側Cでは判定済みの位置を戻さない。抽選に外れた場合も同じ。
advanceMilestones(count, announce = true){
    const state = this.milestones;
    if(state.startedAt === null){
        state.startedAt = Date.now();
        this.saveMilestones();
    }
    const step = count < 100 ? 10 : 50;
    const mark = Math.floor(count / step) * step;
    if(mark <= state.checked) return 0;
    const from = state.checked;
    state.checked = mark;
    this.saveMilestones();
    if(!announce) return 0;
    // 長い連掛けで複数の節目を通過したら、必ず祝う節目を優先。
    const guaranteed = mark >= 100 ? Math.floor(mark / 100) * 100 : mark >= 50 ? 50 : 10;
    if(guaranteed > from) return guaranteed;
    const chance = mark < 50 ? 0.4 : mark < 100 ? 0.3 : 0.5;
    return Math.random() < chance ? mark : 0;
}

milestoneMessage(mark, size, record, pair = null){
    const n = mark + "匹";
    const special = mark === 500 || mark === 1000;
    const passed = this.totalCount > mark;
    const goal = n + (passed ? "突破" : "達成");
    const { closeness, personalityLevel } = this.personalityMemory;
    const close = closeness >= 80 || personalityLevel >= 4;
    const familiar = closeness >= 60 || personalityLevel >= 2;
    let text;
    if(pair){
        const catches = pair.left && pair.right
            ? "左" + pair.left + "連、右" + pair.right + "連で"
            : (pair.left || pair.right) + "連！合計";
        const both = (special ? "★" : "") + catches + goal + "！";
        if(both.length <= 18) return both;
        if(("左右で" + goal + "！").length <= 18) return "左右で" + goal + "！";
        return n + "！";
    }
    if(size >= 2){
        text = size + "連掛けで" + goal + "！";
        if(record) text = size + "連で" + goal + "！自己新です！";
        if(special) text = "★" + text;
    }else if(record){
        text = (special ? "★" : "") + n + "！自己新記録ですね！";
    }else if(special){
        text = mark === 500 ? "★500匹！すごい一日ですね" : "★ついに1000匹！感激です！";
    }else if(mark === 10){
        const slow = this.afterLongSilence || Date.now() - this.milestones.startedAt >= 30 * 60 * 1000;
        text = slow ? "やっと10匹！嬉しいですね" : "おっ、もう10匹ですね！";
    }else if(mark === 50){
        text = close ? "一緒に50匹、嬉しいです！" : "やりましたね！50匹です！";
    }else if(mark < 100){
        text = this.randomChoice([n + "、順調ですね", n + "まで来ましたね！"]);
    }else if(mark % 100 === 50){
        text = "気づけば" + n + "ですね";
    }else if(this.milestones.story?.quiet && mark === 100){
        text = "あの静かな時間から100匹です！";
    }else if(personalityLevel >= 5){
        text = n + "！思い出が増えましたね";
    }else if(personalityLevel === 3 && !close){
        text = n + "、嬉しいですね！";
    }else if(close){
        text = "一緒に" + n + "、嬉しいです！";
    }else if(familiar){
        text = "やりましたね！" + n + "です！";
    }else{
        text = n + "になりましたね！";
    }
    // 数字の桁が多くても文の途中で切らず、短い形に替える。
    if(text.length <= 18) return text;
    const compact = size + "連で" + goal + "！";
    if(size >= 2 && compact.length <= 18) return compact;
    return goal.length < 18 ? goal + "！" : n + "！";
}

speakMilestone(mark, size, pair = null){
    const best = this.checkRecordBreak();
    const added = pair ? (pair.left || 1) + (pair.right || 1) : size;
    const record = best && this.totalCount - added <= best;
    const first = this.personalityMemory.journal["first"+mark] === this.milestones.day;
    const message = first && size === 1 && !pair ? "初の" + mark + "匹！感激です！" :
        this.milestoneMessage(mark, size, record, pair);
    this.tripMemory.pendingSpeech = null;
    this.afterLongSilence = false;
    this.speak({ speak:true, reason:record ? "record_break" : "milestone", message });
}

// 訂正用の差分は端末内の当日分だけ保持。レポート保存後は確定する。
undoGrowth(side, count, total){
    const m = this.personalityMemory;
    delete this.milestones.highlight;
    const entries = this.milestones.gains || [];
    if(this.milestones.hits){
        this.milestones.hits = this.milestones.hits.filter(hit=>{
            if(hit[1] !== Number(side==="right")) return true;
            if(hit[2] > count) return false;
            hit[3] = Math.min(hit[3],count);
            return true;
        });
        this.analyzeFishingStyle();
    }
    for(let i = entries.length-1; i >= 0; i--){
        const e = entries[i];
        if(e.side !== side || e.end <= count) continue;
        const removed = Math.min(e.size, e.end-count);
        const trust = Math.min(e.trust, removed*0.05);
        this.state.trust = Math.max(0,this.state.trust-trust);
        const remaining = e.size-removed;
        const extra = n=>n>=2 ? Math.min(20,n*3) : 0;
        this.state.excitement = Math.max(0,this.state.excitement-10*removed-extra(e.size)+extra(remaining));
        this.state.mood = Math.max(50,this.state.mood-3*removed);
        this.state.happiness = Math.max(50,100-(100-this.state.happiness)/Math.pow(0.95,removed));
        e.trust -= trust;
        e.size -= removed;
        e.end = count;
        if(!e.size || (e.multi && e.size < 2)){
            this.addExperience(-e.talk);
            m.closeness = Math.max(0,m.closeness-e.close);
            e.talk = e.close = 0;
        }
        if(!e.size) entries.splice(i,1);
    }
    const data = m.multiCatch;
    const groups = [...data.left,...data.right];
    const valid = {multi:groups.length, five:groups.some(([,n])=>n===5),
        hundred:total >= 100, record:total > this.getPastBest()};
    for(const [key,ok] of Object.entries(valid)){
        const bonus = this.milestones.bonuses?.[key];
        if(ok || !bonus) continue;
        this.addExperience(-bonus.points);
        this.state.trust = Math.max(0,this.state.trust-bonus.trust);
        if(m.bondDay) delete m.bondDay[key];
        delete this.milestones.bonuses[key];
    }
    if(Number.isFinite(this.milestones.priorRecord)){
        m.recordCount = Math.max(this.milestones.priorRecord,total);
    }
    if(total < this.milestones.rare?.minimum){
        delete m.journal[this.milestones.rare.key];
        delete this.milestones.rare;
    }
    if((this.milestones.hits?.length || 0) < 5 && this.milestones.story) this.milestones.story.fastMorning = false;
    if(!total){
        delete this.milestones.story;
        Object.assign(this.state,{happiness:50, concern:0, excitement:0, mood:50});
    }
    this.saveMilestones();
}

finishCatch(side, batch){
    if(this.catchBatches[side] !== batch) return;
    const m = this.personalityMemory;
    if(m.multiCatch.day !== getSoloLocalDate(new Date())){
        this.cancelCatchBatch(side);
        return;
    }
    if(m.bondDay?.date !== m.multiCatch.day) m.bondDay = {date:m.multiCatch.day};
    const {size,end} = batch;
    const hits = this.milestones.hits ||= [];
    // [釣行中の経過ms, 右なら1, 先頭匹数, 終了匹数]。連掛けも1ヒット。
    const at = batch.group.at;
    const hit = [at, Number(side==="right"), end-size+1, end];
    const index = hits.findIndex(item=>item[0]>at);
    if(index < 0) hits.push(hit);
    else hits.splice(index,0,hit);
    if(hits.length > 500) this.milestones.hitOffset = hits.shift()[0];
    this.analyzeFishingStyle();
    this.milestones.lastHit = this.lastCatchTime;
    const trust = Math.max(0, Math.min(100-this.state.trust,size*0.05));
    this.state.trust += trust;
    this.state.excitement = Math.min(100,this.state.excitement+10*size);
    this.state.mood = Math.min(100,this.state.mood+3*size);
    this.state.happiness = 100-(100-this.state.happiness)*Math.pow(0.95,size);
    this.state.boredom *= Math.pow(0.3,size);
    this.milestones.priorRecord ??= m.recordCount;
    m.recordCount = Math.max(m.recordCount,this.totalCount);
    const story = this.milestones.story ||= {};
    const elapsed = Date.now()-(this.milestones.startedAt ?? Date.now());
    if(elapsed <= 600000 && hits.length >= 5 && new Date().getHours()<12) story.fastMorning = true;
    const prior = hits[index < 0 ? hits.length-2 : index-1];
    if(at-(prior?.[0] ?? this.milestones.hitOffset ?? 0) >= partnerTiming.window){
        story.quiet = true;
        if(this.totalCount === size) story.slow = true;
    }
    const before = m.experience, close = m.closeness;
    const bonuses = this.milestones.bonuses ||= {};
    let points = 0;
    const bonus = (key,value,event=false)=>{
        if(m.bondDay?.[key]) return;
        const old = this.state.trust;
        if(event) this.growBond(key);
        else{
            m.bondDay[key] = true;
            this.addExperience(value);
        }
        bonuses[key] = {points:value,trust:this.state.trust-old};
        points += value;
    };
    if(size >= 2) bonus("multi",0,true);
    if(size === 5 && !m.journal.firstFive) bonus("five",3);
    if(!this.catchBatches[side==="left"?"right":"left"]){
        if(this.totalCount >= 100 && !m.journal.firstHundred) bonus("hundred",3);
        const best = this.getPastBest();
        for(const n of [200,300]){
            const key = "first" + n;
            if(!m.journal[key] && this.totalCount >= n && this.milestones.checked < n &&
               best < n && (this.milestones.priorRecord || 0) < n) m.journal[key] = m.multiCatch.day;
        }
        if(best && this.totalCount > best) bonus("record",3,true);
    }
    const { past, hundredDays } = this.dailyReports;
    const rare = past < 10000 && past+this.totalCount >= 10000 ? "tenThousand" :
        hundredDays === 9 && this.totalCount >= 100 ? "tenDays" : null;
    const pending = this.catchBatches[side==="left"?"right":"left"];
    if(rare && !pending && !m.journal[rare] && this.canChat()){
        m.journal[rare] = true;
        this.milestones.rare = {key:rare,minimum:rare === "tenDays" ? 100 : 10000-past};
        this.rareLine = rare === "tenDays" ? "100匹以上の日が10日目ですね！" : "一緒に通算1万匹！感激です！";
    }
    this.reactToCatch(side,batch);
    if(this.rareLine){
        this.speak({speak:true,reason:"milestone",message:this.rareLine});
        this.rareLine = null;
    }
    (this.milestones.gains ||= []).push({side,end,size,trust,multi:size>=2,
        talk:Math.max(0,m.experience-before-points),close:m.closeness-close});
    this.saveMilestones();
    this.savePersonalityMemory();
}

reactToCatch(side, batch){
    if(this.catchBatches[side] !== batch) return;
    this.cancelCatchBatch(side);
    const data = this.personalityMemory.multiCatch;
    if(data.day !== getSoloLocalDate(new Date())) return;
    const active = this.canChat();
    const size = batch.size;
    // 左右の入力が重なったときは、両側が確定した時点で一度だけ祝う。
    const pending = this.catchBatches.left || this.catchBatches.right;
    const mark = pending ? 0 : this.advanceMilestones(this.totalCount, active);
    if(!pending && this.totalCount >= 100 && !this.personalityMemory.journal.firstHundred){
        this.rememberFirsts(this.totalCount);
        this.savePersonalityMemory();
    }
    if(size < 2){
        if(this.rareLine) return;
        const other = this.lastMultiCatch;
        if(!pending && other?.deferred && other.side !== side){
            const message = other.deferred;
            delete other.deferred;
            if(mark) this.speakMilestone(mark, size, { [other.side]:other.size });
            else if(active) this.speak({ speak:true, reason:"multi_catch", message });
            return;
        }
        if(mark){
            this.speakMilestone(mark, size);
            return;
        }
        if(active && !this.catchBatches.left && !this.catchBatches.right &&
           !(this.lastMultiCatch && Date.now() - this.lastMultiCatch.time < 5000)){
            this.immediateThink();
        }
        return;
    }

    const previous = this.multiCatchStats();
    data[side].push([batch.end, size]);
    if(size === 5) this.rememberFirsts(this.totalCount - (pending?.size || 0));

    this.state.excitement = Math.min(100, this.state.excitement + Math.min(20, size * 3));
    this.tripMemory.pendingSpeech = null;
    this.afterLongSilence = false;

    // 左右がほぼ同時に確定した場合は両方の匹数を表示する。
    const other = this.lastMultiCatch;
    const now = Date.now();
    let message;
    let pair = null;
    if(other && other.side !== side && now - other.time <= this.multiCatchWindow){
        const left = side === "left" ? size : other.size;
        const right = side === "right" ? size : other.size;
        pair = { left, right };
        message = "おぉ、左" + left + "連、右" + right + "連ですね！";
    }else if(size === 10 && previous.best < 10){
        message = "初の10連掛け！私もびっくり！";
    }else if(this.milestones.story?.slow && !previous.today){
        message = "待った分、" + size + "連は嬉しいですね！";
    }else if(previous.best && size > previous.best){
        message = size + "連掛け！自己新記録ですね！";
    }else if(size === 2 && previous.today && data.pastGroups >= 3 &&
             this.personalityMemory.journal.days >= 3 && Math.random()<0.2 &&
             !this.isRepeatedMessage("今日も連掛け、嬉しいです！")){
        message = "今日も連掛け、嬉しいです！";
    }else if(size === 2 && previous.groups % 3 === 2){
        message = "また2連掛け！お上手ですね";
    }else if(size === 2){
        message = previous.groups % 2 === 0 ? "おぉ!!Double Bite!!" :
            this.randomChoice(["おっ、2連掛けが来ましたね！", "2連掛け、私も嬉しいです！"]);
    }else if(previous.groups >= 2 && previous.groups % 3 === 2){
        message = size + "連掛け、さすがですね！";
    }else if(previous.today && size > previous.today){
        message = "おっ、今日一番の" + size + "連掛けですね！";
    }else{
        message = ({3:"やりましたね、3連掛け！", 4:"わぁ、4連掛け！嬉しいですね",
            5:"えっ、5連掛け！驚きました！"})[size] || "おぉ、" + size + "連掛け！すごいですね";
    }
    // 同じ連掛けが続いても、初回の驚きを何度も繰り返さない。
    if(!pair && !mark && size <= previous.today && this.isRepeatedMessage(message)){
        const n = size + "連";
        const where = side === "left" ? "左" : "右";
        const options = [
            n + "掛け、見事ですね！",
            "また" + n + "！嬉しいですね",
            where + "に" + n + "、来ましたね！",
            n + "、いい流れですね",
            n + "掛け、私もわくわくします",
            n + "！一緒に喜びましょう",
            where + "は" + n + "で" + batch.end + "匹ですね",
            "今度も" + n + "掛けですね！"
        ].filter(text=>text.length <= 18 && !this.isRepeatedMessage(text));
        const fresh = options.filter(text=>!this.isRepeatedTopic(text));
        if(options.length) message = this.randomChoice(fresh.length ? fresh : options);
        else{
            const total = n + "で合計" + this.totalCount + "匹！";
            message = total.length <= 18 ? total : n + "掛けですね！";
        }
    }
    this.lastMultiCatch = { side, size, time:now };
    if(this.rareLine) return;
    if(mark && size === 10 && previous.best < 10 && !pair && !(this.getPastBest() && this.totalCount > this.getPastBest())){
        const line = "初の10連掛け！合計" + this.totalCount + "匹！";
        this.speak({ speak:true, reason:"multi_catch", message:line.length <= 18 ? line : message });
    }else if(mark){
        this.speakMilestone(mark, size, pair);
    }else if(active && pending && this.totalCount >= this.nextMilestone()){
        // 反対側が単発でも、確定時にこの連掛けを一言にまとめられるよう残す。
        this.lastMultiCatch.deferred = message;
        this.savePersonalityMemory();
    }else if(active){
        this.speak({ speak:true, reason:"multi_catch", message });
    }else{
        this.savePersonalityMemory();
    }
}

observe(count, side, sideCount) {
    if(this.restorePending) return;

    const now = Date.now();


// カウントが増えた時だけ処理
  if (count > this.totalCount) {
    this.invalidateFarewell();
    // 日付変更後に画面を開いたまま釣り続けた場合も最初の釣果で登録する。
    if(this.personalityMemory.journal.lastDay !== this.milestones.day){
        this.registerTrip();
        this.growBond("trip");
    }
    this.settleEmotions(now);
    this.state.concern = 0;


// 前回から何秒経過したか
const interval =
    (now - this.lastCatchTime) / 1000;

if(interval >= 180){

    this.afterLongSilence = true;

}

        // 総数更新
        this.totalCount = count;

// =========================
// 今日の釣果経験記録
// =========================

if(
    !this.tripMemory.history
){

    this.tripMemory.history = [];

}


this.tripMemory.history.push({

    side,
    count: count,

    time: now,

    interval: interval

});


// 最新100件保持

if(
    this.tripMemory.history.length > 100
){

    this.tripMemory.history.shift();

}



// =========================
// 今日の最高値記録
// =========================

this.tripMemory.maxCount =
    Math.max(
        this.tripMemory.maxCount,
        count
    );


this.tripMemory.catchCount =
    count;



        // 最終ヒット時間更新
        this.lastCatchTime = now;



        // =========================
        // 記憶へ保存
        // =========================

        this.memory.catchHistory.push({

            side,
            count: count,

            time: now,

            interval: interval.toFixed(1)

        });

// =========================
// 記憶容量制御
// 最新500件保持
// =========================

if(
    this.memory.catchHistory.length > 500
){

    this.memory.catchHistory.shift();

}

        // =========================
        // 内部状態変化
        // =========================

        // =========================
// ヒット時の感情変化
// =========================

// 感情と信頼度は左右別の連掛け判定後に反映する。
// =========================
// 今日の出来事を記録
// =========================

this.tripMemory.events.push({

    time:Date.now(),

    side,
    count:count,

    mood:this.state.mood,

    excitement:this.state.excitement

});


// =========================
// 最新100件だけ保持
// =========================

if(
    this.tripMemory.events.length > 100
){

    this.tripMemory.events.shift();

}







// 学習は連掛けが確定した時点で行う。

// =========================
// 即時思考チェック
// =========================

if((side === "left" || side === "right") && Number.isInteger(sideCount)){
    this.queueCatch(side, sideCount, now);
}else{
    this.immediateThink();
}


}


}

// =========================
// 即時思考
// Ver2.51
// 釣れた瞬間の反応専用
// =========================

immediateThink(){

    const now = Date.now();
    const flow = this.fishingFlow(now);
    const history = this.milestones.hits || [];
    const last = history[history.length-1];
    const prior = history[history.length-2];
    const waited = last && prior && last[0]-prior[0] >= partnerTiming.window;
    const afterWait = this.afterLongSilence &&
        (waited || !prior || this.lastReason === "long_silence" || flow.halfHour <= 3);
    this.afterLongSilence = false;
    if(afterWait) this.tripMemory.lastStreakCount = null;
    const firstCatch = this.totalCount === 1;
    const record = this.checkRecordBreak();
    const nearBest = this.getPastBest();
    const target = Math.ceil(this.totalCount / 100) * 100;
    const nearGoal = target <= 99999999 && target - this.totalCount === 5 && this.milestones.checked < target;
    const following = this.lastReason === "multi_catch" && now - this.lastMessageTime < 60000;




    // =========================
    // 連続発言防止
    // =========================

    if(
        !firstCatch && !record && !afterWait && now - this.lastMessageTime < 5000
    ){


        return;

    }



    // =========================
    // 重要イベント判定
    // =========================


    let result = null;



    // =========================
    // 記録更新
    // =========================

    if(record){

        result = {

            speak:true,

            reason:"record_break",

            message:this.tripMemory.recordGoal === record + 1
                ? "ついに自己記録を超えましたね！"
                : this.getMessage(
                    "record_break"
                )

        };

    }


    // =========================
    // 挨拶の直後でも、最初の一匹には反応する。
    else if(firstCatch){
        result = {
            speak:true,
            reason:afterWait ? "after_wait" : "emotion",
            message:afterWait ? "待っていた一匹目、来ましたね！" :
                this.randomChoice(["一匹目、来ましたね！", "まずは一匹！私も嬉しいです"])
        };
    }

    // 待った後の一匹は、次の思考ループを待たずに反応する
    else if(afterWait && !nearGoal && !(nearBest && this.totalCount === nearBest-2)){
        if(!waited && !this.hasRoomForChat(now, flow)){
            this.tripMemory.pendingSpeech = null;
            return;
        }
        const story = this.milestones.story;
        const morning = story?.fastMorning && !story.recalledMorning && flow.trend === "return";
        const reply = this.getWaitReply();
        const lines = [reply,"来ましたね、私もほっとしました"]
            .filter(text=>text && !this.isRepeatedMessage(text));
        if(!morning && !lines.length){
            this.tripMemory.pendingSpeech = null;
            return;
        }
        if(morning) story.recalledMorning = true;
        result = {speak:true, reason:"after_wait",
            message:morning ? "朝の勢い、戻ってきましたね！" :
                this.lastReason === "long_silence" && lines.includes(reply) ? reply : this.randomChoice(lines)};

    }

    // 通常の相づちより、直前の会話や目前の目標を優先。
    else if(nearGoal && !this.isRepeatedMessage("あと5匹で" + target + "匹ですね")){
        result = {speak:true, reason:"goal", message:"あと5匹で" + target + "匹ですね"};
    }else if(nearBest && this.totalCount === nearBest - 2 &&
             !this.isRepeatedMessage("あと3匹で自己新ですね！")){
        this.tripMemory.recordGoal = nearBest + 1;
        result = {speak:true, reason:"goal", message:"あと3匹で自己新ですね！"};
    }else if(following && !this.isRepeatedMessage("まだ群れがいそうですね")){
        result = {speak:true, reason:"emotion", message:"まだ群れがいそうですね"};
    }
    // 爆釣反応
    else {


        const situation =
            this.analyze();



        if(situation.streak && this.tripMemory.history.length >= 3){
            // 連続釣果中は、最初の反応の後に少し間を置く。
            const last = this.tripMemory.lastStreakCount;
            if(last != null && this.totalCount - last < 5){
                this.tripMemory.pendingSpeech = null;
                return;
            }
            this.tripMemory.lastStreakCount = this.totalCount;

            result = {

                speak:true,

                reason:"streak",

                message:
                    this.getMessage(
                        "streak"
                    )

            };

        }else{
            this.tripMemory.lastStreakCount = null;
        }

    }



    // =========================
    // 今の釣果を優先し、保留した言葉は次の釣果に持ち越さない
    // =========================

    const pending = this.tripMemory.pendingSpeech;
    this.tripMemory.pendingSpeech = null;
    // 釣れ続けて待機の発言がない時間帯は、今の一匹に合う短い相づちを選ぶ。
    if(!result && now-this.lastMessageTime >= 12*60000 && flow.recent >= 2 &&
       this.hasRoomForChat(now,flow)){
        const choices = [
            this.generateExperienceRecall(),
            "また一匹、嬉しいですね",
            "穂先から目が離せませんね",
            "私も楽しくなってきました",
            "おっ、また来ましたね！"
        ];
        const line = choices.find(text=>text && !this.isRepeatedTopic(text) &&
            !this.speechMemory.history.some(item=>item.message === text && now-item.time < 60*60000));
        if(line) result = {speak:true,reason:"emotion",message:line};
    }
    // 直前の待ち時間に作った候補は、新しいヒットも含めて判定し直す。
    if(!result && pending && now-pending.queuedAt <= partnerTiming.pending &&
       ["experience_recall","today_good","today_slow"].includes(pending.reason)){
        const message = this.generateExperienceRecall();
        if(!message) return;
        result = {speak:true,reason:"experience_recall",message};
    }

    if(!result && pending){
        if(now-pending.queuedAt > partnerTiming.pending || this.isRepeatedTopic(pending.message)) return;
        result = pending;
        if(pending.reason === "difference"){
            const diff = this.getDifferenceFromLastTrip();
            if(diff === null || Math.abs(diff) < 50) return;
            result.message = `前回より${Math.abs(diff)}匹${diff > 0 ? "多い" : "少ない"}ですね。`;
        }else if(
            ["long_silence", "record_break", "streak"].includes(pending.reason) ||
            /静か|待ちましょう|待つ時間|来てほしい|そろそろ/.test(pending.message)
        ){
            result = {speak:true, reason:"emotion", message:"おっ、来ましたね！"};
        }
    }

    if(!result){


        return;

    }



    // =========================
    // 口調補正
    // =========================

    if(!firstCatch && !record && !afterWait && !following && result.reason !== "goal"){
        if(!this.hasRoomForChat(now,flow) || this.isRepeatedTopic(result.message)) return;
        if(this.isRepeatedMessage(result.message) && this.speechMemory.history.some(item=>
           item.message === result.message && now-item.time < 60*60000)) return;
    }
    result.message =
        this.applyPersonalityLevel(

            this.applyCloseness(

                result.message

            )

        );






    // =========================
    // 発言
    // =========================

    this.speak(
        result
    );


}


// =========================
// 待っていた時のひと言に続けて、一匹を喜ぶ
// =========================

getWaitReply(){
    const replies = {
        "次の一匹が楽しみですね": "待ってました！嬉しいですね",
        "群れが戻ってきますように": "おっ、戻ってきたのかな？",
        "こんな日もありますよね": "待った甲斐がありましたね！",
        "温かいものが恋しいですね": "来ましたね！元気が出ました",
        "二匹目、のんびり待ちましょう": "二匹目、来ましたね！",
        "さっきも待った後に来ましたね": "今回も待った甲斐がありましたね！",
        "さっきは立て続けに来ましたね": "また来ましたね！この一匹、嬉しいです",
        "少し静かな時間ですね": "静かな時間のあとの一匹、嬉しいですね",
        "今ごろ、エサを見に来ているかな": "おっ、エサを見つけてくれましたね！",
        "穂先がちょんと動くの、楽しみですね": "来ましたね！私までドキッとしました",
        "次の一匹をゆっくり待ちましょう": "一緒に待った甲斐がありましたね！"
    };
    const reply = replies[this.lastThought.message];
    if(this.lastReason === "long_silence" && reply && !this.isRepeatedMessage(reply)){
        return reply;
    }
    return this.getMessage("after_wait");
}

// 途中保存の有無に関係なく、現在のカウントと一致する実測値だけで判定する。
personalBest(count){
    return this.personalBestLines(count)?.[0] ?? null;
}

personalBestLines(count){
    const {journal,multiCatch} = this.personalityMemory;
    const {seasonBest,hourlyBest} = this.dailyReports;
    const groups = multiCatch.left.length+multiCatch.right.length;
    if(journal.bestGroups > 0 && groups > journal.bestGroups)
        return [
            "連掛け" + groups + "回！今までで最多です", "連掛けの回数、自己新ですね！",
            "連掛け" + groups + "回！最多ですね", "連掛けの新記録、嬉しいです！",
            "連掛けの最多記録、忘れませんよ"
        ];
    if(seasonBest > 0 && count > seasonBest) return [
        "今シーズン一番の釣果ですね！", "今季の最高記録、更新ですね！",
        "今季一番！やりましたね", "今季の記録更新、私も嬉しいです",
        "今季一番の釣り、忘れませんよ"
    ];
    const hourly = typeof liveHourlyHistory === "undefined" ? null : liveHourlyHistory.total;
    if(hourlyBest > 0 && this.hasHourlyTotals({hourly,endCount:count}) && Math.max(...hourly)>hourlyBest)
        return [
            "時間別の釣果、自己新ですね！", "一時間の釣果、新記録ですね！",
            "一時間で自己新！お見事です", "あの一時間、私も夢中でした",
            "一時間の新記録、嬉しかったです"
        ];
    return null;
}

// 入力・訂正後は選び直す。前の表示は同じ一言を続けないためだけに使う。
invalidateFarewell(){
    if(this.milestones.farewell){
        this.previousPreview = this.milestones.farewell.line;
        delete this.milestones.farewell;
    }
}

finishMessage(count){
    const state = this.milestones;
    if(state.farewell?.count === count) return state.farewell.line;

    const memory = this.personalityMemory;
    const level = memory.personalityLevel || this.getPersonalityLevel();
    const close = memory.closeness >= 80 || level >= 4;
    const familiar = memory.closeness >= 60 || level >= 2;
    // 各候補は順に、丁寧な言い方・親しみのある言い方・一緒に過ごした気持ち。
    const lines = this.finishLines(count);
    const preferred = close ? lines.slice(2) : lines.slice(0,familiar ? 4 : 3);
    const previous = state.farewell?.line ?? this.previousPreview;
    const available = lines.filter(line=>line.length <= 18 && line !== memory.journal.lastFarewell);
    const fresh = available.filter(line=>line !== previous);
    const pool = fresh.length ? fresh : available;
    const choices = pool.filter(line=>preferred.includes(line));
    const line = this.randomChoice(choices.length ? choices : pool);
    state.farewell = {count,line};
    this.saveMilestones();
    return line;
}

finishLines(count){
    const state = this.milestones;
    const data = this.personalityMemory.multiCatch;
    const minutes = (Date.now()-(state.startedAt ?? Date.now()))/60000;
    const groups = data.left.length + data.right.length +
        Object.values(this.catchBatches).filter(batch=>batch?.size>=2).length;
    if(!count) return [
        "次の一匹も一緒に待ちましょう", "今日もお疲れさまでした",
        "また一緒に挑戦しましょうね", "次の一匹、私も楽しみです",
        "静かな時間もご一緒できましたね"
    ];
    const first = this.personalityMemory.journal.firstHundred;
    for(const n of [300,200,100]){
        const date = n === 100 ? first : this.personalityMemory.journal["first"+n];
        if(count >= n && (date === data.day || (n === 100 && !date))){
            const fish = n + "匹";
            return [
                "初の" + fish + "、忘れませんよ！", "初の" + fish + "、おめでとうございます",
                "初の" + fish + "！やりましたね", "初の" + fish + "、私も感激です",
                "初の" + fish + "、一緒に喜びましたね"
            ];
        }
    }
    const best = this.getPastBest();
    if((state.savedRecord && count >= best) || state.bonuses?.record || (best && count > best)) return [
        "自己新記録、私も嬉しいです！", "自己新記録、おめでとうございます",
        "自己新記録！やりましたね", "自己新記録、一緒に喜びましたね",
        "今日の自己新、忘れませんよ"
    ];
    const pending = Object.values(this.catchBatches).filter(Boolean);
    const biggest = Math.max(this.multiCatchStats().today,...pending.map(batch=>batch.size));
    const personal = this.personalBestLines(count);
    if(personal) return personal;
    if(biggest >= 5){
        const catchName = biggest <= 99999 ? biggest + "連" : "連掛け";
        return [
            "あの" + catchName + "、忘れませんよ！", "あの" + catchName + "、お見事でした",
            "あの" + catchName + "、すごかったですね", "あの" + catchName + "、私も驚きました",
            "あの" + catchName + "、まだ嬉しいです"
        ];
    }
    // 最後の一匹を実際に待った時間と、釣れてから終了までの時間を分ける。
    const times = (state.hits || []).map(hit=>hit[0]);
    for(const batch of pending) times.push(batch.group.at);
    times.sort((a,b)=>a-b);
    const last = times[times.length-1];
    const before = times[times.length-2] ?? state.hitOffset ?? 0;
    if(last-before >= 15*60000 && minutes*60000-last <= 10*60000)
        return [
            "最後の一匹、嬉しかったですね", "最後の一匹、待った甲斐がありました",
            "最後の一匹、来てくれましたね", "最後の一匹、私もほっとしました",
            "最後の一匹、一緒に喜びましたね"
        ];
    if(groups >= 3) return [
        "連掛け続きで大興奮でした！", "今日は連掛けが多かったですね",
        "何度も連掛け、お見事でした", "連掛けのたびに嬉しかったです",
        "今日の連掛け、忘れませんよ"
    ];
    if(minutes >= 30 && !state.hitOffset){
        const late = times.filter(t=>t>=minutes*30000).length;
        if(late >= 4 && late >= (times.length-late)*2) return [
            "後半、よく釣れましたね！", "後半の追い上げ、お見事でした",
            "後半、ぐっと伸びましたね", "後半は私も夢中でした！",
            "後半、楽しかったですね！"
        ];
    }
    if(this.fishingFlow().trend === "return") return [
        "また釣れ始めてよかったですね", "待った甲斐がありましたね",
        "最後にまた来てくれましたね", "また釣れて私もほっとしました",
        "一緒に待った甲斐がありましたね"
    ];
    if(minutes >= 180) return [
        "長い一日、お疲れさまでした", "長い時間、お疲れさまでした",
        "気づけばもうこんな時間ですね", "長い時間、ご一緒できて嬉しいです",
        "一緒だと時間がたつのが早いですね"
    ];
    if(minutes >= 30 && count <= 3) return [
        "一匹ずつ、大切な釣果ですね", "今日の一匹、嬉しかったですね",
        "釣れた瞬間、嬉しかったですね", "あの一匹、私も嬉しかったです",
        "一緒に待った時間も思い出ですね"
    ];
    return [
        "今日もお疲れさまでした", "今日もありがとうございました",
        "今日も楽しかったですね！", "また一緒に来ましょうね",
        "今日もご一緒できて嬉しかったです", "次の釣りも楽しみです"
    ];
}

// 余韻は既存の待機枠で一度だけ。訂正・終了後は持ち越さない。
rememberHighlight(result){
    const state = this.milestones;
    let line;
    if(result.reason === "record_break") line = "あの記録、忘れられませんね";
    else if(result.reason === "milestone" && state.checked >= 100 && state.checked%100 === 0)
        line = state.checked + "匹、まだ嬉しいです";
    else if(result.reason === "multi_catch" && this.lastMultiCatch?.size >= 5)
        line = "あの" + this.lastMultiCatch.size + "連、すごかったですね";
    if(line && line.length <= 18) state.highlight = {line,at:Date.now()};
}

canChat(){
    return !document.hidden && !this.milestones.returnMode &&
        !!document.querySelector("#soloCounterScreen.active") &&
        !document.querySelector(".modal.active, .ac-solo-modal.active, #soloGraphModal:not(.hidden), #helpModal.show");
}

// 大切な節目・連掛けと最初の一匹は、雑談の制限より優先する。
hasRoomForChat(now, flow = this.fishingFlow(now)){
    const recent = (this.milestones.spoken || []).filter(t=>now-t < partnerTiming.recent);
    const busy = Math.min(1,flow.halfHour/80);
    const gap = partnerTiming.ordinary + busy*60000 + Math.max(0,recent.length-2)*45000;
    return recent.length < 5 && now-this.lastMessageTime >= gap;
}

waitingDue(now){
    const anchor = Math.max(this.lastCatchTime, this.lastMessageTime);
    if(this.waitAnchor !== anchor){
        this.waitAnchor = anchor;
        const minutes = (anchor - this.lastCatchTime) / 60000;
        const [min,max] = minutes >= 30 ? [10,15] : minutes >= 20 ? [7,10] :
            minutes >= 10 ? [5,7] : minutes >= 3 ? [3,5] : [2,3];
        const factor = this.habits?.long && minutes >= 10 ? 1.1 : 1;
        this.waitUntil = anchor + (min + Math.random()*(max-min))*60000*factor;
    }
    // 釣果のたびに短い待機間隔に戻っても、雑談が集中しないようにする。
    if(now < this.waitUntil) return false;
    if(this.totalCount === 0) return true;
    const flow = this.fishingFlow(now);
    // 定期的に釣れている間は、通常のヒット間隔を「待ち」とみなさない。
    if(flow.halfHour >= 4 && now-this.lastCatchTime < 5*60000) return false;
    const idleGap = partnerTiming.idleGap + Math.max(0,4-flow.halfHour)*120000;
    if(this.milestones.lastIdle && now-this.milestones.lastIdle < idleGap) return false;
    return this.hasRoomForChat(now,flow);
}

getWaitingMessage(){
    const minutes = (Date.now() - this.lastCatchTime) / 60000;
    const state = this.milestones;
    const elapsed = state.startedAt == null ? 0 : (Date.now()-state.startedAt)/60000;
    const hour = new Date().getHours();
    const period = hour < 5 ? null : hour < 9 ? "朝の空気、いいですね" :
        hour < 12 ? "午前の釣り、楽しみましょう" :
        hour < 13 ? "お昼ですね。ひと息つきますか？" :
        hour < 17 ? "午後ものんびりいきましょう" :
        hour < 19 ? "もう夕方ですね" : null;
    const event = state.highlight;
    if(event && Date.now()-event.at >= partnerTiming.highlightMin){
        delete state.highlight;
        this.saveMilestones();
        if(Date.now()-event.at <= partnerTiming.highlightMax && typeof event.line === "string" &&
           !this.isRepeatedMessage(event.line) && !state.recalledHighlights?.includes(event.line)){
            (state.recalledHighlights ||= []).push(event.line);
            return event.line;
        }
    }
    const used = state.timeLines ||= [];
    const line = elapsed >= 180 && !used.includes("3h") ? ["3h","もう一緒に3時間ですね"] :
        elapsed >= 120 && elapsed < 180 && !used.includes("2h") ? ["2h","気づけばもう2時間ですね"] :
        elapsed >= 2 && period && !used.includes(period) && Math.random()>0.6 ? [period,period] : null;
    if(line){
        used.push(line[0]);
        this.saveMilestones();
        return line[1];
    }
    const personal = !state.spokeBest && this.personalBest(this.totalCount);
    if(personal && personal.length <= 18 && !this.isRepeatedMessage(personal)){
        state.spokeBest = true;
        return personal;
    }
    const previous = this.previousHourLine();
    if(previous && !this.isRepeatedTopic(previous) && Math.random()<0.2){
        state.compared = true;
        this.saveMilestones();
        return previous;
    }
    if(!state.personal && minutes >= 3 && Math.random()<0.12){
        const line = hour>=5 && hour<9 ? "朝の釣り、好きなんです" :
            this.multiCatchStats().today >= 2 ? "私、次の連掛けも楽しみです" :
            "私、この静けさも好きです";
        if(!this.isRepeatedTopic(line) && !this.isRepeatedMessage(line)){
            state.personal = true;
            this.saveMilestones();
            return line;
        }
    }
    if(minutes >= 5){
        const memory = this.sharedMemory();
        if(memory) return memory;
    }
    const lines = minutes >= 30
        ? ["温かいものが恋しいですね", "一緒にひと息つきましょう", "のんびりお付き合いしますよ"]
        : minutes >= 20
        ? ["こんな日もありますよね", "ゆっくりいきましょうね", "私もここで待っています"]
        : minutes >= 10
        ? ["群れが戻ってきますように", "そろそろ来てほしいですね", "穂先が気になりますね"]
        : minutes >= 3
        ? ["次の一匹が楽しみですね", "静かな時間ですね", "私はこの時間も好きです"]
        : [];
    const fresh = lines.filter(text => !this.isRepeatedMessage(text) && !this.isRepeatedTopic(text));
    if(fresh.length) return this.randomChoice(fresh);
    const history = this.tripMemory.history || [];
    // 同じ待ち時間の途中で、同じ出来事を何度も持ち出さない。
    if(!this.afterLongSilence){
        if(this.totalCount === 0){
            return "最初の一匹、一緒に待ちましょう";
        }
        const last = history[history.length - 1];
        let message;
        if(last && last.interval >= 180 && history.length > 1){
            message = "さっきも待った後に来ましたね";
        }else if(history.length >= 3 && this.analyze().streak){
            message = "さっきは立て続けに来ましたね";
        }else if(this.totalCount === 1){
            message = "二匹目、のんびり待ちましょう";
        }
        if(message && !this.isRepeatedMessage(message)) return message;
    }
    const fallback = this.getMessage("long_silence");
    if(!fallback || this.isRepeatedMessage(fallback) || this.isRepeatedTopic(fallback)) return null;
    return fallback;
}

// 話したい気持ち
getSpeakDesire(){

    let desire = 20;

    // 盛り上がっている
    desire += this.state.excitement * 0.4;

    // 機嫌が良い
    desire += this.state.mood * 0.2;

    // 信頼関係
    desire += this.state.trust * 0.3;

    // 心配している
    desire += this.state.concern * 0.2;

    // 退屈
    desire += this.state.boredom * 0.2;

    // 親密度
    desire +=
        this.personalityMemory.closeness * 0.2;

    return Math.min(
        Math.round(desire),
        100
    );

}


// =========================
// Focus決定
// Ver2.1
// =========================

updateFocus(){

    const now = Date.now();

// 記録更新は最優先
if(
    this.checkRecordBreak()
){

    this.focus.topic = "record_break";
    this.focus.since = now;
    this.focus.strength = 100;

    return;

}

    // 現在のFocusを30秒維持
    if(
        this.focus.topic &&
        now - this.focus.since < 30000
    ){
        return;
    }

    let topic = null;
    let strength = 0;

    // 爆釣
    if(this.state.excitement >= 70){

        topic = "streak";
        strength = this.state.excitement;

    }

    // 長時間釣れない
    else if(this.state.concern >= 60){

        topic = "silence";
        strength = this.state.concern;

    }

    // 記録更新が近い
    else{

        const best = this.getPastBest();

        if(best){

            const remain =
                best - this.totalCount;

            if(
                remain > 0 &&
                remain <= 20
            ){

                topic = "record_break";
                strength = 80;

            }

        }

    }

    // 変更されたら保存
if(topic !== this.focus.topic){

    this.focus.topic = topic;

    this.focus.since = Date.now();

    this.focus.strength = strength;

    // 即時思考リセット
    this.lastImmediateTopic = "";

    console.log(
        "Focus変更:",
        topic
    );

}

}

// =========================
// 思考蓄積
// Ver2.2
// =========================

updateThought(){

    // Focusなし
    if(!this.focus.topic){

        this.thought.level =
            Math.max(
                0,
                this.thought.level - 5
            );

        return;

    }

    // Focus変更
    if(this.thought.topic !== this.focus.topic){

        this.thought.topic =
            this.focus.topic;

        this.thought.level = 20;

        this.thought.updated =
            Date.now();

        return;

    }

    // 同じ事を考え続ける
    this.thought.level =
        Math.min(
            this.thought.level + 5,
            100
        );

// =========================
// 長く考えすぎたら
// 少し飽きる
// =========================

if(

    this.thought.level >= 100

){

    this.thought.level = 80;

}


    this.thought.updated =
        Date.now();

}

// =========================
// 考え残し更新
// Ver2.40
// =========================

updateLingeringThought(){

    if(!this.focus.topic){

        if(this.lingeringThought.strength > 0){

            this.lingeringThought.strength--;

        }

        return;

    }

    if(

        this.lingeringThought.topic !==

        this.focus.topic

    ){

        this.lingeringThought.topic =
            this.focus.topic;

        this.lingeringThought.strength = 30;

        this.lingeringThought.created =
            Date.now();

        return;

    }

    this.lingeringThought.strength =
        Math.min(

            this.lingeringThought.strength + 2,

            100

        );

}

// =========================
// 心の中で考える
// Ver2.2
// =========================

updateInnerThought(){

    let message = null;
    let reason = null;

    switch(this.focus.topic){

        case "streak":

            message = "今日は流れが続きそう";
            reason = "streak";
            break;

        case "silence":

            message = "そろそろ釣れてほしい";
            reason = "long_silence";
            break;

        case "record_break":

            message = "記録更新が見えてきた";
            reason = "record_break";
            break;

        default:

            return;

    }

    // 同じ思考なら自信だけ育てる
    if(
        this.innerThought.message === message
    ){

        this.innerThought.confidence =
            Math.min(
                this.innerThought.confidence + 5,
                100
            );

        return;

    }

    // 新しい思考へ切替
    this.innerThought = {

        message,
        reason,

        since:Date.now(),

        confidence:20

    };

}

// =========================
// 次回思考間隔を決定
// Step 2.30-⑰
// =========================

getNextThinkInterval(){


    // 基本10秒

    let base = 10000;



    // =========================
    // 盛り上がっている時
    // =========================

    if(
        this.state.excitement >= 70
    ){

        // 気になって早めに見る

        base -= 3000;

    }



    // =========================
    // 静かな時間
    // =========================

    if(
        this.state.boredom >= 50
    ){

        // ゆっくり様子を見る

        base += 5000;

    }



    // =========================
    // 発言疲労による影響
    // =========================

    if(
        this.speechControl
    ){

        base +=
            this.speechControl.fatigue * 20;

    }



    // =========================
    // 人間らしい揺らぎ
    // =========================

    const randomOffset =
        Math.floor(
            Math.random() * 6000
        )
        -3000;



    let interval =
        base + randomOffset;



    // =========================
    // 最低5秒
    // =========================

    interval =
        Math.max(
            5000,
            interval
        );



    // =========================
    // 最大30秒
    // =========================

    interval =
        Math.min(
            30000,
            interval
        );



    // 記録

    this.thinkingState.interval =
        interval;



    return interval;


}


// =========================
// 自然な発言間隔判断
// =========================

canSpeakNaturally(){


    const now =
        Date.now();



    // =========================
    // 時間経過で疲労回復
    // =========================

    const elapsed =
        (now -
        this.speechControl.lastCheck)
        /1000;



    // 10秒ごとに少し回復

    this.speechControl.fatigue -=
        elapsed * 0.5;



    this.speechControl.fatigue =
        Math.max(
            0,
            this.speechControl.fatigue
        );



    this.speechControl.lastCheck =
        now;



    // =========================
    // 必要な間隔計算
    // =========================

    let interval = 90;



    // 盛り上がっている時

    if(
        this.state.excitement >= 70
    ){

        interval -= 30;

    }



    // 静かな時

    if(
        this.state.boredom >= 50
    ){

        interval += 30;

    }



    // 発言疲労が高い

    interval +=
        this.speechControl.fatigue;



    // =========================
    // 前回発言からの時間
    // =========================

    const silence =
        (now -
        this.lastMessageTime)
        /1000;



    if(
        silence < interval
    ){

        return false;

    }



    return true;


}


think() {

    const now = Date.now();
    this.settleEmotions(now);

this.updateFocus();

this.updateThought();

this.updateLingeringThought();

this.updateInnerThought();

// Focusは少しずつ弱くなる
if(this.focus.strength > 0){

    this.focus.strength -= 1;

}

if(this.focus.strength < 0){

    this.focus.strength = 0;

}

if(
    this.focus.strength <= 10
){

    this.focus.topic = null;

    this.thought.topic = null;

    this.thought.level = 0;

}

// =========================
// 感情の自然変化
// =========================

// 盛り上がりは時間経過で自然減衰

const elapsedThink =
    (now - this.thinkingState.lastThinkTime)
    /1000;


this.state.excitement =
    Math.max(
        this.state.excitement -
        elapsedThink * 0.05,
        0
    );


this.thinkingState.lastThinkTime =
    now;

// 機嫌は50へ少しずつ戻る
if(this.state.mood > 50){

    this.state.mood--;

}
else if(this.state.mood < 50){

    this.state.mood++;

}


// =========================
// 今話したい気分
// =========================

let desireToTalk = 20;
let speakDesire = 0;

// =========================
// 時間経過による感情変化
// =========================

const silence =
    (now - this.lastCatchTime) / 1000;


// 1分以上釣れていない
if(silence > 60){

    this.state.boredom += 0.5;

}

// =========================
// 心配度は settleEmotions() で経過時間から求める。
if(silence >= 600 && !document.hidden && document.querySelector("#soloCounterScreen.active")){
    this.growBond("waiting");
}

// 長時間停止でテンション低下

if(silence > 180){

    this.state.excitement -= 5;

}


// 範囲調整

this.state.boredom =
    Math.min(
        Math.max(
            this.state.boredom,
            0
        ),
        100
    );


this.state.excitement =
    Math.max(this.state.excitement,0);

const situation = this.analyze();

const today =
    this.analyzeToday();

// =========================
// 話したくなる条件
// =========================

// 長く沈黙している
if(situation.silence > 180){

    desireToTalk += 40;

}

// 爆釣中
if(situation.streak){

    desireToTalk += 30;

}

// テンションが高い
if(this.state.excitement >= 60){

    desireToTalk += 20;

}

// 退屈している
if(this.state.boredom >= 50){

    desireToTalk += 15;

}

let result = {

        speak:false,

        reason:null,

        message:null

    };

// =========================
// 発言候補
// =========================

let candidates = [];

// =========================
// 実体験からの思い出
// =========================

const experienceMessage =
    this.generateExperienceRecall();

// =========================
// 経験記憶から思い出す
// =========================

if(

    experienceMessage &&

    !this.isRepeatedMessage(
        experienceMessage
    )

){

    candidates.push({

        priority:65,

        reason:"experience_recall",

        message:
            experienceMessage

    });

}

// =========================
// 自発的な記憶想起
// =========================

const recallThought =
    this.generateRecallThought();


if(recallThought){

    candidates.push({

        priority:55,

        reason:"recall_memory",

        message:recallThought

    });

}


// =========================
// 心の中で十分考えたら話す
// =========================

if(

    this.innerThought.confidence >= 40

){

    candidates.push({

        priority:65,

        reason:this.innerThought.reason,

        message:this.innerThought.message

    });

}

// =========================
// 過去の記憶から話題生成
// =========================

const memoryMessage =
    this.getMemoryMessage();


// もっとも自然な話題を選ぶ

const memoryTopic =

    experienceMessage ||

    recallThought ||

    memoryMessage;


if(memoryTopic){

    candidates.push({

        priority:55,

        reason:"memory",

        message:memoryTopic

    });

}


// =========================
// 私自身の感情候補
// =========================

const partnerEmotionMessage =
    this.getPartnerEmotionMessage();



if(partnerEmotionMessage){


    candidates.push({

        priority:35,

        reason:"partner_emotion",

        message:
            partnerEmotionMessage

    });


}


// =========================
// 前回釣行比較
// =========================

const previousMessage =
    this.getPreviousTripMessage();



if(previousMessage){


    candidates.push({

        priority:60,

        reason:"previous_trip",

        message:
            previousMessage

    });


}


// =========================
// 過去最高記録チェック
// =========================

const oldRecord =
    this.checkRecordBreak();



if(oldRecord){


    candidates.push({

        priority:100,

        reason:"record_break",

message:
this.getMessage("record_break")

    });


}

// =========================
// 人格傾向補正
// =========================

const personalityBias =
    this.getPersonalityBias();

// =========================
// 過去比較候補
// =========================

const pastResult =
    this.compareWithPast();

const traits =
    this.getPersonalityTraits();

// =========================
// 前回との差
// =========================

const diff =
    this.getDifferenceFromLastTrip();

if(diff !== null){

    let diffMessage = null;

if(diff >= 50){

    diffMessage =
        `前回より${diff}匹多いですね。`;

}
else if(diff <= -50){

    diffMessage =
        `前回より${Math.abs(diff)}匹少ないですね。`;

}

    if(diffMessage){

        candidates.push({

            priority:55,

            reason:"difference",

            message:diffMessage

        });

    }

}


if(pastResult){

    let pastMessage = null;

    if(
        pastResult === "better"
    ){

        if(
    Math.random() <
    (traits.memory / 100)
){

            pastMessage =
                "前回までのペースを越えていますね。";

        }else{

    pastMessage =
        this.getPastTripMessage();

}

    }

    if(
        pastResult === "worse"
    ){

        if(
    Math.random() <
    (traits.memory / 100)
){

            pastMessage =
                "今日は少しゆっくりですね。";

        }else{

    pastMessage =
        this.getPastTripMessage();

}

    }

    if(pastMessage){

        candidates.push({

            priority:50,

            reason:"past_compare",

            message:pastMessage

        });

    }

}

// =========================
// 今日＋過去の複合判断
// =========================

if(

    today &&

    pastResult

){

    if(

        today.pace === "slow" &&

        pastResult === "better"

    ){

        candidates.push({

            priority:60,

            reason:"mixed",

            message:
                this.getMessage(
                    "mixed_good"
                )

        });

    }

}

// =========================
// ユーザー理解による候補
// =========================

const styleMessage =
    this.getFishingStyleMessage();


if(styleMessage){

    candidates.push({

        priority:35,

        reason:"fishing_style",

        message:styleMessage

    });

}


// =========================
// 感情による発言候補
// =========================

const emotionMessage =
    this.getEmotionMessage();


if(emotionMessage){


    candidates.push({

    priority:
        40 +
        (
            personalityBias
            ? personalityBias.bonus
            : 0
        ),

    reason:"emotion",

    message:emotionMessage

});


}

// =========================
// 今日の釣行評価
// =========================

if(today){

    if(today.pace === "good"){

        candidates.push({

            priority:45,

            reason:"today_good",

            message:
                this.getMessage(
                    "today_good"
                )

        });

    }

    else if(today.pace === "slow"){

        candidates.push({

            priority:45,

            reason:"today_slow",

            message:
                this.getMessage(
                    "today_slow"
                )

        });

    }

}


// =========================
// 自然な発言間隔制御
// =========================

if(
    !this.canSpeakNaturally()
){

    const hasRecall =
        candidates.some(
            c => c.reason === "recall_memory"
        );

    if(!hasRecall){

        return result;

    }

}

    // =========================
    // 3分以上釣れていない
    // =========================

    const silenceTime =
        (now - this.lastCatchTime) / 1000;



    if(silenceTime > 180){

    candidates.push({

        priority:80,

        reason:"long_silence",

        message:
            this.getMessage("long_silence")

    });

}

// =========================
// 爆釣状態
// =========================

if(situation.streak){


    const streakMessage =
        this.getMessage("streak");


    if(
        !this.isRepeatedMessage(
            streakMessage
        )
    ){

        candidates.push({

            priority:70,

            reason:"streak",

            message:
                streakMessage

        });

    }


}

// =========================
// 十分考えた事だけ話す
// =========================

if(

    this.thought.level >= 50 &&

    this.focus.topic

){

    switch(this.focus.topic){

        case "streak":

            candidates.push({

                priority:80,

                reason:"streak",

                message:
                    "この流れ、まだ続きそうですね"

            });

            break;

        case "silence":

            candidates.push({

                priority:80,

                reason:"long_silence",

                message:
                    "そろそろ来ても良さそうですね"

            });

            break;

        case "record_break":

            candidates.push({

                priority:90,

                reason:"record_break",

                message:
                    "記録更新が近づいてきましたね"

            });

            break;

    }

}

// =========================
// AIが発言候補を選択
// =========================

if(candidates.length > 0){

// =========================
// 自発的な思い出補正
// =========================

const recallCandidate =
    candidates.find(
        c =>
        c.reason === "recall_memory"
    );


if(
    recallCandidate
){

    recallCandidate.priority +=
        this.getRecallPriorityBonus();

}

// =========================
// 長いコメントを少しだけ不利にする
// =========================

const DISPLAY_WIDTH_LIMIT = 44;

for(const candidate of candidates){

    if(!candidate.message) continue;

    const width =
        this.getDisplayWidth(
            candidate.message
        );

    if(width > DISPLAY_WIDTH_LIMIT){

        candidate.priority -=
            Math.floor(
                (width - DISPLAY_WIDTH_LIMIT) / 2
            );

    }

}


    const best =
    this.selectBestCandidate(
        candidates
    );

    speakDesire =
    this.getSpeakDesire();

// =========================
// デバッグログ
// =========================


// =========================
// 長く考えていた事は
// 話したくなる
// =========================

if(

    this.thought.level >= 70

){

    speakDesire += 15;

}

if(

    this.thought.level >= 90

){

    speakDesire += 10;

}

    // 最後にもう一度考える
const selected = best;

    if(selected){

        if(
            speakDesire < 20
        ){


            return result;
        }


        result = {

            speak:true,

            reason:selected.reason,

            // 口調は実際にカウントされた時点で一度だけ補正する
            message:selected.message

        };

    }

}


// =========================
// 話す気分による最終制御
// Ver2.50
// =========================

if(
    result.speak &&
    desireToTalk < 30
){

    const strongReasons = [

        "record_break",
        "after_wait",
        "long_silence",
        "streak",

        "experience_recall",
        "recall_memory"

    ];


    const isStrongReason =
        strongReasons.includes(
            result.reason
        );


    const priority =
        result.reason &&
        candidates.find(
            c =>
            c.reason === result.reason
        )?.priority || 0;



    if(

        !isStrongReason &&

        priority < 65 &&

        speakDesire < 60

    ){

        result.speak = false;

    }

}

return result;


}



getMessage(reason){

    const messages = {

// =========================
// 私自身の感情
// =========================

happiness_high:[

"この瞬間を一緒に見られて嬉しいです",

"今日は変化があって楽しいですね",

"一匹一匹の出会いが印象に残りますね",

"こういう時間って良いですね"

],

concern_high:[

    "少し静かな時間ですね",

    "こういう時間も釣りの一部ですね",

    "焦らず流れを待ちましょう",

    "次の動きをゆっくり見ていきましょう",

    "静かな時間も楽しめていますね"

],

trust_high:[

    "いつものペースが出ていますね",

    "釣り方の特徴が少し分かってきました",

    "一緒に過ごす時間も増えましたね"

],

streak:[

    "連続で来ていますね",

    "良い流れができていますね",

    "この流れ、心地いいですね",

    "良いペースが続いていますね",

    "良い流れが長く続いていますね",

    "今日は本当に安定していますね",

    "ここまで安定するのは珍しいですね",

    "まだ良い流れが残っていますね"

],

// =========================
// ユーザー理解メッセージ
// =========================

style_active:[

    "流れを掴むのが上手ですね",

    "タイミングが絶妙ですね",

    "チャンスへの反応が早いですね"

],


style_patient:[

    "待つ時間も大切にできていますね",

    "焦らず続けるところ、素敵な釣りですね",

    "粘った一匹の価値を分かっていますね"

],


style_balanced:[

    "切り替えが上手ですね",

    "流れに合わせるのが上手ですね",

    "安定した釣り運びですね"

],

record_break:[

"前の記録を超えましたね",

"新しい記録になりましたね",

"また一つ大切な記録が増えましたね",

"今日は特別な一日になりましたね"

],


long_silence:[

    "少し静かな時間ですね",

    "こういう時間も釣りの一部ですね",

    "流れが変わるのを待つ時間ですね",

    "次の一匹をゆっくり待ちましょう",

    "まだこれから動くかもしれませんね",

    "小さなアタリも、一緒に見ていましょう",

    "今ごろ、エサを見に来ているかな",

    "穂先がちょんと動くの、楽しみですね",

    "肩の力を抜いて、ひと息つきましょう"

],


after_wait:[

    "おっ、来ましたね！",

    "おぉ！来ましたね",

    "やっと来ましたね。",

    "この一匹、嬉しいですね。",

    "待った甲斐がありましたね。",

    "この一匹は特別ですね",

    "これは嬉しいですね"

],

// =========================
// 過去の思い出メッセージ
// =========================

memory_compare:[

    "前の釣行より良い流れになっていますね",
    
    "前回の経験が活きていますね",

    "以前よりリズムが自然ですね",

    "釣りの経験が生きていますね"

],


memory_record:[

    "今日は新しい思い出になりそうですね",

    "この時間も大切な記録になりますね",

    "また一つ一緒の経験が増えましたね"

],

    // =========================
    // 感情：テンション高い
    // =========================

excitement_high:[

    "私まで嬉しくなってきました",

    "なんだかワクワクしてきますね",

    "この流れ、見ていて楽しいです",

    "今日は良い展開ですね"

],

    // =========================
    // 感情：退屈
    // =========================

    boredom_high:[

        "少し静かな時間ですね",

        "焦らず次の一匹を待ちましょう",

        "待つ時間も釣りの楽しみですね",

        "ゆっくり流れを待ちましょう"

    ],



    // =========================
    // 感情：機嫌が良い
    // =========================

    mood_high:[

        "今日は良い流れが来ていますね",

        "今日は心地よい流れですね",

        "落ち着いた良い時間ですね",

        "ゆっくり楽しめていますね"

    ],

today_good:[

    "今日は安定した一日になっていますね",

    "ここまで良い流れで続いていますね",

    "今日は落ち着いて楽しめていますね",

    "良い時間を積み重ねていますね",

    "今日は印象に残る釣りになっていますね"

],

today_slow:[

    "今日は少しゆっくりな流れですね。",

    "今日は落ち着いたペースですね。",

    "焦らず楽しんでいきましょう。",

    "こういう日もありますね。"

],

mixed_good:[

    "ゆっくりでも前回より良い流れですね",

    "今は静かですが順調ですよ",

    "焦らなくても大丈夫そうですね"

],

// =========================
// 思い出
// =========================

memory:[

    "前にもこんな流れの日がありましたね",

    "以前もこんなペースでしたね",

    "今日は前回の釣りを少し思い出しますね",

    "こういう日は印象に残りますね",

    "前にも似た時間がありましたね"

]


};


    const list = messages[reason];


    if(!list){
        return "";
    }

    if(["long_silence", "after_wait", "streak"].includes(reason)){
        const recent = this.speechMemory.history
            .filter(item => item.reason === reason)
            .slice(-4);
        const choices = list.filter(text =>
            !recent.some(item => item.message === text)
        );
        if(choices.length) return this.randomChoice(choices);
    }

    return list[
        Math.floor(Math.random()*list.length)
    ];

}


analyze(){

    const now = Date.now();


    let result = {

        pace:"normal",

        streak:false,

        silence:0,

        total:this.totalCount

    };



    // =========================
    // 無反応時間
    // =========================

    result.silence =
        ((now - this.lastCatchTime) / 1000);



    // =========================
    // 直近の釣れ方を見る
    // =========================

    const history =
        this.memory.catchHistory;



    if(history.length >= 3){


        const last3 =
            history.slice(-3);



        const interval1 =
            Number(last3[1].interval);



        const interval2 =
            Number(last3[2].interval);



        // 左右が交互でも同じ連掛けの2匹を別のヒットとして扱わない。
        const groups = last3.map(item => item.group || item);
        if(new Set(groups).size < 3) return result;

        // 30秒以内で3匹
        if(
            interval1 < 30 &&
            interval2 < 30
        ){

            result.pace="fast";

            result.streak=true;

        }

    }



    return result;


}

// =========================
// 今日の釣行分析
// =========================

// ホーム滞在を除いた釣行時間で比較。連掛けは匹数にかかわらず1ヒット。
fishingFlow(now = Date.now()){
    const {hits = [], startedAt, hitOffset = 0} = this.milestones;
    const elapsed = Math.max(0,now-(startedAt ?? now));
    const windowMs = partnerTiming.window;
    let recent = 0, previous = 0, halfHour = 0;
    for(let i=hits.length-1; i>=0; i--){
        const age = elapsed-hits[i][0];
        if(age >= partnerTiming.recent) break;
        halfHour++;
        if(age < windowMs) recent++;
        else if(age < windowMs*2) previous++;
    }
    let trend = "unknown";
    if(elapsed-hitOffset >= windowMs*2){
        if(!recent) trend = "quiet";
        else if(!previous && recent >= 2) trend = hits.length > recent ? "return" : "rise";
        else if(recent >= previous*1.6 && recent-previous >= 3) trend = "rise";
        else if(previous >= recent*1.6 && previous-recent >= 3) trend = "slow";
        else if(Math.min(previous,recent)>=2 &&
                Math.abs(previous-recent) <= Math.max(1,previous*0.25)) trend = "steady";
    }
    return {trend, recent, previous, halfHour};
}

analyzeToday(){
    const {trend} = this.fishingFlow();
    if(trend === "unknown") return null;
    const pace = trend === "steady" ? "good" :
        trend === "quiet" || trend === "slow" ? "slow" : "normal";
    return {pace};
}

getEmotionMessage(){


    // =========================
    // テンションが高い
    // 本当に盛り上がっている時だけ
    // =========================

    if(
        this.state.excitement >= 75
    ){

        return this.getMessage(
            "excitement_high"
        );

    }



    // =========================
    // 退屈している
    // 長い沈黙時のみ
    // =========================

    if(
        this.state.boredom >= 50
    ){

        return this.getMessage(
            "boredom_high"
        );

    }



    // =========================
    // 機嫌が良い
    // 穏やかな好調状態
    // =========================

    if(
        this.state.mood >= 80 &&
        this.state.excitement < 60
    ){

        return this.getMessage(
            "mood_high"
        );

    }



    // 条件なし

    return null;


}


// =========================
// ランダム選択
// =========================

randomChoice(list){

    return list[
        Math.floor(
            Math.random() * list.length
        )
    ];

}


// =========================
// 親密度による口調補正
// Ver2.52 修正版
// =========================

applyCloseness(message){


    const closeness =
        this.personalityMemory.closeness;


    if(!message){

        return message;

    }



    // 親密度60未満
    // → 補正なし

    if(closeness < 60){

        return message;

    }

// =========================
// 思い出系メッセージは補正しない
// =========================

if(
    message.includes("前回") ||
    message.includes("以前") ||
    message.includes("覚") ||
    message.includes("思い出")
){

    return message;

}


    // =========================
    // 親密度80以上
    // 自然な相棒感追加
    // =========================

    if(closeness >= 80){


        // すでに相棒表現がある場合
        if(
    message.includes("一緒に") ||
    message.includes("私も") ||
    message.includes("私の") ||
    message.includes("見守") ||
    message.includes("待っています") ||
    message.includes("応援しています") ||
    message.includes("来ました") ||
    message.includes("おっ") ||
    message.includes("おぉ")
        ){

            return message;

        }



        // 親密な言い回しは、元の話題に合う文だけに使う。
        const additions = {
            "少し静かな時間ですね": "少し静かですね。一緒に待ちましょう",
            "次の一匹をゆっくり待ちましょう": "次の一匹、一緒にのんびり待ちましょう",
            "良いペースが続いていますね": "このペース、私も楽しいです",
            "この一匹、嬉しいですね。": "この一匹、私も嬉しいです！",
            "待った甲斐がありましたね。": "一緒に待った甲斐がありましたね！",
            "新しい記録になりましたね": "新記録ですね！私も嬉しいです",
            "今日はどんな一日になるか楽しみですね": "今日の釣り、私も楽しみです",
            "新しい思い出を作っていきましょう": "一緒にいい思い出を作りましょう"
        };

        if(
            Object.prototype.hasOwnProperty.call(additions, message) &&
            Math.random() < 0.35
        ){
            message = additions[message];

        }


    }



    return message;


}



// =========================
// 人格レベルによる口調補正
// =========================

applyPersonalityLevel(message){

    const traits =
    this.getPersonalityTraits();

const level =
    this.personalityMemory.personalityLevel;


// =========================
// 観察力による補足
// Ver2.54 調整
// =========================

if(

    traits.observation >= 80 &&

    this.totalCount >= 100

){

    const avoidTodayWords = [

        "前回",
        "以前",
        "記録",
        "思い出",
        "覚え",
        "過去"

    ];


    const isMemoryMessage =
        avoidTodayWords.some(
            word =>
            message.includes(word)
        );


    if(

        !isMemoryMessage &&

        /^(連続で来ていますね|良い流れができていますね|良いペースが続いていますね|安定した釣り運びですね)$/.test(message) &&

        Math.random() < 0.3

    ){

        message =
            "今日は" + message;

    }

}

    switch(level){

// Lv1
case 1:

            return message;

// Lv2
case 2:

            if(this.getDisplayWidth(message + "。") > 36){
                return message;
            }

            return message.replace(
                /ですね$/,
                "ですね。"
            );

// Lv3
case 3:
    if(traits.warmth >= 60){
        const phrases = {
            "良い流れができていますね": "この流れを楽しみましょう",
            "今日は良い展開ですね": "今日はいい展開で楽しいですね",
            "この流れ、心地いいですね": "心地いい流れを楽しみましょう"
        };
        if(Object.prototype.hasOwnProperty.call(phrases, message) && Math.random() < 0.35){
            return phrases[message];
        }
    }
    return message;


// Lv4
case 4:


    if(message === "今日は新しい思い出になりそうですね"){
        message = "今日はいい思い出になりそうです";
    }

    return message;


// Lv5
case 5:
    if(traits.warmth >= 100){
        const phrases = {
            "前の記録を超えましたね": "記録更新、私も嬉しいです！",
            "新しい記録になりましたね": "新記録、一緒に喜びましょう！",
            "この一匹は特別ですね": "私にとっても特別な一匹です"
        };
        if(Object.prototype.hasOwnProperty.call(phrases, message) && Math.random() < 0.25){
            return phrases[message];
        }
    }
    return message;


        default:

            return message;

    }

}

// =========================
// 人格成長
// =========================

updatePersonality(){


    const exp =
        this.personalityMemory.experience;


    // 親密度は一緒に過ごした時間や会話で加算し、経験値で上書きしない。

    // 性格ランク

    if(exp >= 500){

        this.personalityMemory.rank =
            "partner";

    }
    else if(exp >= 250){

        this.personalityMemory.rank =
            "friend";

    }
    else{

        this.personalityMemory.rank =
            "new";

    }

    // =========================
    // 人格レベル同期
    // =========================

    this.personalityMemory.personalityLevel =
        this.getPersonalityLevel();


}


// =========================
// 私自身の感情発言
// =========================

getPartnerEmotionMessage(){
    if(this.state.concern >= 50) return this.getMessage("concern_high");
    if(this.state.happiness >= 70) return this.getMessage("happiness_high");
    if(this.state.trust >= 70) return this.getMessage("trust_high");
    return null;
}

// =========================
// ユーザー理解による発言
// =========================

getFishingStyleMessage(){

    const silence =
        (Date.now() - this.lastCatchTime) / 1000;

    // 3分以上釣れていない時はスタイル評価しない
    if(silence > 180){

        return null;

    }

    const style =
        this.personalityMemory.fishingStyle;


if(this.habits?.steady && style === "balanced" && this.totalCount >= 5 && Math.random()<0.3){
    return "今日も一匹ずつ、順調ですね";
}
if(style === "fast"){

    return this.getMessage(
        "style_active"
    );

}


    if(style === "patient"){

        return this.getMessage(
            "style_patient"
        );

    }


    if(style === "balanced"){

        return this.getMessage(
            "style_balanced"
        );

    }


    return null;


}


// =========================
// 釣りスタイル判定
// =========================

getFishingStyle(){

    const memory =
        this.personalityMemory;

    // テンポ型
if(
    memory.fastCatchCount >= 5 &&
    memory.fastCatchCount >
    memory.patienceCount * 2
){

        memory.fishingStyle = "fast";

        return "fast";

    }

    // 慎重型
    if(
        memory.patienceCount >
        memory.fastCatchCount * 2
    ){

        memory.fishingStyle = "patient";

        return "patient";

    }

    // バランス型
    memory.fishingStyle = "balanced";

    return "balanced";

}

// =========================
// 人格レベル情報
// =========================

getPersonalityTraits(){

    const level =
        this.personalityMemory.personalityLevel || 1;

    switch(level){

        case 1:

            return{

                warmth:20,

                observation:20,

                memory:10

            };

        case 2:

            return{

                warmth:40,

                observation:35,

                memory:25

            };

        case 3:

            return{

                warmth:60,

                observation:55,

                memory:45

            };

        case 4:

            return{

                warmth:80,

                observation:75,

                memory:70

            };

        case 5:

            return{

                warmth:100,

                observation:100,

                memory:100

            };

        default:

            return {

                warmth:20,

                observation:20,

                memory:10

            };

    }

}


getPersonalityBias(){


    const topic =
        this.personalityMemory.favoriteTopic;


    if(!topic){

        return null;

    }



    switch(topic){


        case "fish":

            return {

                topic:"fish",

                bonus:20

            };


        case "waiting":

            return {

                topic:"waiting",

                bonus:10

            };


        case "skill":

            return {

                topic:"skill",

                bonus:10

            };


        case "flow":

            return {

                topic:"flow",

                bonus:10

            };


    }


    return null;


}

getPersonalityLevel(){

    const exp =
        this.personalityMemory.experience;


    if(exp >= 500){
        return 5;
    }

    if(exp >= 300){
        return 4;
    }

    if(exp >= 150){
        return 3;
    }

    if(exp >= 50){
        return 2;
    }

    return 1;

}


getDisplayWidth(text){

    if(!text) return 0;

    let width = 0;

    for(const ch of text){

        width += (ch.charCodeAt(0) <= 0xFF) ? 1 : 2;

    }

    return width;

}

// =========================
// ユーザー釣りスタイル分析
// =========================

analyzeFishingStyle(){
    const state = this.milestones;
    const m = this.personalityMemory;
    const hits = state.hits || [];
    if(hits.length < 5){
        if(state.styleBefore) Object.assign(m,state.styleBefore);
        return;
    }
    state.styleBefore ||= {
        fishingStyle:m.fishingStyle, fastCatchCount:m.fastCatchCount, patienceCount:m.patienceCount
    };
    let fast = 0, slow = 0, previous = state.hitOffset || 0;
    for(const [at] of hits){
        const interval = at-previous;
        if(interval < 30000) fast++;
        if(interval > 300000) slow++;
        previous = at;
    }
    m.fastCatchCount = fast;
    m.patienceCount = slow;
    this.getFishingStyle();
}

isRepeatedMessage(message){


    if(!message){

        return false;

    }


    const history =
        this.speechMemory.history || [];


    // 最近20回を見る

    const recent =
        history.slice(-20);



    for(const item of recent){


        if(!item.message){

            continue;

        }



        const oldMessage =
            item.message;



        // 完全一致

        if(
            oldMessage === message
        ){

            return true;

        }



        // 一方を含む場合も重複扱い

        if(
            oldMessage.includes(message) ||
            message.includes(oldMessage)
        ){

            return true;

        }


    }


    return false;


}


isRepeatedTopic(message){


    const topic =
        this.getMessageTopic(message);


    if(topic === "other"){

        return false;

    }


    return this.topicMemory
        .slice(-3)
        .includes(topic);


}

// =========================
// 状況による優先順位補正
// Step2.30-⑧
// =========================

adjustCandidatePriority(candidate)

{

    let priority = candidate.priority;

    const situation = this.analyze();

    // -------------------------
    // 長時間釣れていない
    // -------------------------

    if(situation.silence > 180){

        if(candidate.reason === "long_silence"){

            priority += 40;

        }

        if(candidate.reason === "today_good"){

            priority -= 30;

        }

        if(candidate.reason === "streak"){

            priority -= 40;

        }

    }

    // -------------------------
    // 爆釣中
    // -------------------------

    if(situation.streak){

        if(candidate.reason === "streak"){

            priority += 30;

        }

        if(candidate.reason === "today_good"){

            priority += 20;

        }

    }

    // -------------------------
    // テンションが高い
    // -------------------------

    if(this.state.excitement >= 70){

        if(candidate.reason === "emotion"){

            priority += 15;

        }

    }

    return priority;

}

// =========================
// 感情による優先順位補正
// Step2.30-⑫
// =========================

adjustEmotionPriority(candidate){

    let bonus = 0;

    // 嬉しい
    if(
        this.state.happiness >= 70
    ){

        if(
            candidate.reason === "emotion" ||
            candidate.reason === "today_good" ||
            candidate.reason === "streak"
        ){

            bonus += 15;

        }

    }

    // 心配
    if(
        this.state.concern >= 50
    ){

        if(
            candidate.reason === "long_silence"
        ){

            bonus += 20;

        }

    }

    // 信頼
    if(
        this.state.trust >= 70
    ){

        if(
            candidate.reason === "memory" ||
            candidate.reason === "previous_trip"
        ){

            bonus += 15;

        }

    }

    return bonus;

}

// =========================
// 考え残し補正
// Ver2.40
// =========================

adjustLingeringPriority(candidate){

    if(
        !this.lingeringThought.topic
    ){

        return 0;

    }

    const topic =
        this.getReasonTopic(
            candidate.reason
        );

    if(
        topic ===
        this.lingeringThought.topic
    ){

        return Math.floor(
            this.lingeringThought.strength
            * 0.3
        );

    }

    return 0;

}

// =========================
// 話題切替補正
// Ver2.40
// =========================

adjustTopicSwitch(candidate){

    const topic =
        this.getReasonTopic(
            candidate.reason
        );

    // 初回
    if(
        !this.topicSwitch.lastTopic
    ){

        return 0;

    }

    // 同じ話題が続く
    if(
        topic ===
        this.topicSwitch.lastTopic
    ){

        if(
            this.topicSwitch.sameCount >= 2
        ){

            return -20;

        }

        return -5;

    }

    // 新しい話題を少し優遇
    return 10;

}


// =========================
// 重み付きランダム選択
// Step2.30-⑪
// =========================

weightedRandom(candidates){

    if(candidates.length === 0){

        return null;

    }

    let total = 0;

    for(const item of candidates){

        total += item.score;

    }

    let rand =
        Math.random() * total;

    for(const item of candidates){

        rand -= item.score;

        if(rand <= 0){

            return item;

        }

    }

    return candidates[0];

}


selectBestCandidate(
    candidates
){

    const available = [];

    for(const candidate of candidates){

        // 同じ文章ならスキップ
        if(
            this.isRepeatedMessage(
                candidate.message
            )
        ){
            continue;
        }

        // 同じ話題ならスキップ
        if(
            this.isRepeatedTopic(
                candidate.message
            )
        ){
            continue;
        }

        // 同じ理由ならスキップ
        if(
            candidate.reason ===
            this.lastReason
        ){
            continue;
        }

candidate.score =

    this.adjustCandidatePriority(
        candidate
    )

    +

    this.adjustEmotionPriority(
        candidate
    )

    +

    this.adjustLingeringPriority(
        candidate
    )

+

this.adjustTopicSwitch(
    candidate
)

    +

    this.getReasonInterest(
        candidate.reason
    ) * 0.2

    +

    this.getReasonFreshness(
        candidate.reason
    )

    -

    this.getReasonPenalty(
        candidate.reason
    );

        available.push(candidate);

    }

// =========================
// focus中の話題を少し優先
// =========================

for(const candidate of available){

    if(

        this.focus.topic === "record" &&

        candidate.reason === "record_break"

    ){

        candidate.score += 15;

    }

    if(

        this.focus.topic === "waiting" &&

        candidate.reason === "long_silence"

    ){

        candidate.score += 15;

    }

    if(

        this.focus.topic === "streak" &&

        candidate.reason === "streak"

    ){

        candidate.score += 15;

    }

}

if(available.length === 0){

    return candidates[0] || null;

}

const selected =
    this.weightedRandom(
        available
    );




return this.finalThinking(
    selected
);


}


// =========================
// 最終思考
// Step2.30-⑬
// =========================

finalThinking(candidate){

    if(!candidate){
        return null;
    }

    // 思い出話が続きすぎるなら少し我慢
    if(
        candidate.reason === "memory" &&
        this.state.concern >= 70
    ){
        return null;
    }

    // 爆釣なのに静かな話は避ける
    if(
        candidate.reason === "long_silence" &&
        this.state.excitement >= 80
    ){
        return null;
    }

    // =========================
    // 最後は少し迷う
    // =========================

    let probability =
        candidate.score;

    probability +=
        this.getSpeakDesire() * 0.2;

    probability -=
        this.speechControl.fatigue * 0.3;

    probability =
        Math.max(
            5,
            Math.min(
                probability,
                95
            )
        );

if(
    Math.random() * 100 >
    probability + 15
){
    return null;
}

// 同じFocusの話を連続で避ける
if(

    this.focus &&
    this.lastThought &&
    this.lastThought.topic &&
    this.lastThought.topic === this.focus.topic

){

    if(Math.random() < 0.6){

        return null;

    }

}

    return candidate;

}

getMessageTopic(message){


    if(!message){

        return "other";

    }


    // 「時間」だけでは待機・回想・ペースを区別できないため意図を先に判定。
    if(/前回|去年|以前|あの日|思い出|覚えて/.test(message)) return "memory";
    if(/ほっと|ひと安心|待った甲斐/.test(message)) return "relief";
    if(/すごい|さすが|上手|お見事|順調|いいペース|良いペース|いい流れ|良い流れ|好調|調子が良/.test(message)) return "praise";
    if(/感激|感動|びっくり|驚き/.test(message)) return "wonder";
    if(/嬉し|うれし|やりました/.test(message)) return "joy";
    if(/楽しみ|期待|来そう|そろそろ|来てほしい/.test(message)) return "hope";
    if(/ひと息|休憩|ゆっくり|のんびり|お疲れ/.test(message)) return "care";
    if(/私は|私も|好き|一緒/.test(message)) return "together";
    const topics = {


        flow:[
            "流れ",
            "ペース",
            "テンポ",
            "リズム",
            "調子"
        ],


        fish:[
            "魚",
            "群れ",
            "活性",
            "当たり"
        ],


        waiting:[
            "待",
            "静か",
            "焦",
            "粘"
        ],


        skill:[
            "誘い",
            "仕掛け",
            "釣り",
            "腕"
        ]


    };



    for(const topic in topics){


        for(const word of topics[topic]){


            if(message.includes(word)){

                return topic;

            }

        }

    }


    return "other";


}

// =========================
// 発言理由への興味
// =========================

getReasonInterest(reason){

    const table =
        this.conversationMemory.interest;

    if(!table){

        return 50;

    }

    if(table[reason] == null){

        return 50;

    }

    return table[reason];

}

// =========================
// 理由から話題へ変換
// Ver2.40
// =========================

getReasonTopic(reason){

    const table={

        streak:"flow",
        multi_catch:"skill",
        milestone:"memory",
        goal:"flow",

        today_good:"flow",

        today_slow:"flow",

        memory:"memory",

        previous_trip:"memory",

        past_compare:"memory",

        record_break:"memory",

        long_silence:"waiting",

        start:"emotion",

        emotion:"emotion",

        partner_emotion:"emotion",

        difference:"memory",

        fishing_style:"skill",

        mixed:"flow"

    };

    return table[reason] || "other";

}

// =========================
// 興味度更新
// =========================

updateReasonInterest(reason){

    const table =
        this.conversationMemory.interest;

    if(!table){

        return;

    }

    for(const key in table){

        if(key === reason){

    // 同じ話題ほど飽きる
    table[key] -= 8;

    // 連続ならさらに飽きる
    if(this.lastReason === reason){

        table[key] -= 10;

    }

}

        else{

            // 話していない話題は少し興味が戻る
            table[key] += 3;

        }

        table[key] =
            Math.max(
                20,
                Math.min(
                    table[key],
                    100
                )
            );

    }

}

// =========================
// 発言回数による優先度補正
// Step2.30-⑨
// =========================

getReasonPenalty(reason){

    const history =
        this.conversationMemory.reasons;

    if(!history){

        return 0;

    }

    const count =
        history[reason] || 0;

    // 最大20ポイント減点
    return Math.min(
        count * 2,
        20
    );

}

// =========================
// 最近話していない理由を優先
// Step2.30-⑩
// =========================

getReasonFreshness(reason){

    const history =
        this.speechMemory.history;

    if(history.length === 0){

        return 20;

    }

    // 新しいものから見る
    for(
        let i = history.length - 1;
        i >= 0;
        i--
    ){

        if(
            history[i].reason === reason
        ){

            // 何回前だったか
            const distance =
                history.length - i;

            return Math.min(
                distance * 3,
                20
            );

        }

    }

    // 一度も話していない
    return 20;

}

// =========================
// Personality保存
// =========================

loadPersonalityMemory(){


    const saved =
        localStorage.getItem(
            "partnerMindMemory"
        );


    if(saved){


const oldMemory =
    JSON.parse(saved);


this.personalityMemory = {

    ...this.personalityMemory,

    ...oldMemory

};


// 古いデータ補完

if(
    this.personalityMemory.recordAnnounced == null
){

    this.personalityMemory.recordAnnounced =
        false;

}


        console.log(
            "私の記憶を復元しました",
            this.personalityMemory
        );


    }


}

// =========================
// 会話記憶読み込み
// =========================

loadConversationMemory(){

    const saved =
        localStorage.getItem(
            "partnerMindConversation"
        );


    if(saved){

    try{


const oldConversation =
    JSON.parse(saved);


this.conversationMemory =
{

    ...this.conversationMemory,

    ...oldConversation,


    interest:{

        ...this.conversationMemory.interest,

        ...(oldConversation.interest || {})

    },

    reasons:{

        ...this.conversationMemory.reasons,

        ...(oldConversation.reasons || {})

    },

    topics:{

        ...this.conversationMemory.topics,

        ...(oldConversation.topics || {})

    }

};


        console.log(
            "会話経験を復元しました",
            this.conversationMemory
        );


    }
    catch(e){


        console.warn(
            "会話記憶読み込み失敗",
            e
        );

    }
}

}


// =========================
// 過去釣行読み込み
// =========================

loadPastTrips(){
    // 自動保存中のカウントは含めず、保存済みレポートから毎回復元する。
    try{
        const records = JSON.parse(localStorage.getItem("soloRecords") || "[]");
        if(!Array.isArray(records)) return;
        const byId = new Map();
        for(const record of records){
            if(!record?.id || !Number.isSafeInteger(record.total) || record.total < 0) continue;
            byId.set(record.id, {
                id:record.id,
                date:record.date,
                endCount:record.total,
                hourly:record.hourly?.total
            });
        }
        this.tripMemory.recordGoal = null;
        this.savedTrips = Array.from(byId.values());
        // 前回とは当日を除く直近の釣行日。途中保存は日別の最高値にまとめる。
        const today = getSoloLocalDate(new Date());
        const days = new Map();
        for(const trip of this.savedTrips){
            if(!/^\d{4}-\d{2}-\d{2}$/.test(trip.date) || trip.date >= today ||
               !Number.isFinite(Date.parse(trip.date))) continue;
            if(!days.has(trip.date) || days.get(trip.date).endCount <= trip.endCount){
                days.set(trip.date,trip);
            }
        }
        this.pastTrips = [...days.keys()].sort().slice(-10).map(day=>days.get(day));
        const counts = [...days.values()].map(trip=>trip.endCount);
        const season = this.seasonOf(today);
        const seasonTotals = [...days.values()].filter(t=>this.seasonOf(t.date) === season);
        const hourlyBest = this.savedTrips.reduce((best,t)=>{
            if(t.date >= today || !days.has(t.date) || !this.hasHourlyTotals(t)) return best;
            return Math.max(best,...t.hourly);
        },0);
        this.dailyReports = {
            dates:[...days.keys()],
            hourlyBest,
            seasonBest:seasonTotals.reduce((best,t)=>Math.max(best,t.endCount),0),
            past: counts.reduce((sum,n)=>sum+n,0),
            hundredDays: counts.filter(n=>n>=100).length
        };
        this.updateFishingHabits();
        // 更新前の比較結果を、次のタップで話さないようにする。
        if(["difference", "previous_trip", "past_compare", "memory", "mixed", "record_break"]
            .includes(this.tripMemory.pendingSpeech?.reason)){
            this.tripMemory.pendingSpeech = null;
        }
    }catch(e){
        console.warn("相棒の釣果レポート読み込み失敗", e);
    }
}

savePastTrips(){
    if(this.restorePending) return;


    localStorage.setItem(

        "partnerMindTrips",

        JSON.stringify(
            this.pastTrips
        )

    );


}

getPastAverage(trips = this.pastTrips){


    if(
        trips.length === 0
    ){

        return null;

    }



    let total = 0;


    for(const trip of trips){

        total += trip.endCount;

    }



    return Math.floor(
        total / trips.length
    );


}

getPastBest(){


    if(
        this.savedTrips.length === 0
    ){

        return null;

    }



    let best = 0;



    for(const trip of this.savedTrips){


        if(
            trip.endCount > best
        ){

            best =
                trip.endCount;

        }

    }



    return best;


}

getLastTrip(){


    if(
        this.pastTrips.length === 0
    ){

        return null;

    }



    return this.pastTrips[
        this.pastTrips.length - 1
    ];


}

checkRecordBreak(){


    // 今日すでに記録発言済みなら終了

    if(
        this.personalityMemory.recordAnnounced
    ){

        return null;

    }



    const best =
        this.getPastBest();



    if(!best){

        return null;

    }



    if(
        this.totalCount > best
    ){

        return best;

    }



    return null;


}


compareWithPast(){


    const average =
        this.getPastAverage();



    if(
        !average
    ){

        return null;

    }



    const today =
        this.totalCount;



    if(
        today > average * 1.2
    ){

        return "better";

    }



    if(
        today < average * 0.7
    ){

        return "worse";

    }



    return "normal";


}

// =========================
// 過去釣行メッセージ生成
// =========================

// 判定には保存済みの時間別集計だけを使う。0匹や集計不一致から時間を推測しない。
hasHourlyTotals({hourly,endCount}){
    return endCount > 0 && Array.isArray(hourly) && hourly.length === 24 &&
        hourly.every(n=>Number.isSafeInteger(n) && n>=0) &&
        hourly.reduce((sum,n)=>sum+n,0) === endCount;
}

updateFishingHabits(){
    const days = this.pastTrips.filter(trip=>this.hasHourlyTotals(trip));
    const often = test => days.length >= 3 && days.filter(test).length*3 >= days.length*2;
    this.habits = {
        morning:often(t=>t.hourly.slice(0,9).some(Boolean)),
        long:often(t=>t.hourly.filter(Boolean).length >= 4),
        steady:often(t=>t.hourly.some((n,i,a)=>n && a[i+1] && a[i+2])),
        previous:days.length && days[days.length-1] === this.getLastTrip() ? days[days.length-1].hourly : null
    };
}

previousHourLine(){
    const hours = this.habits?.previous;
    const hour = new Date().getHours();
    if(!hours || !hours[hour] || this.milestones.compared) return null;
    // 1時間単位のデータから達成時刻の前後を断定しない。
    return hours.indexOf(Math.max(...hours)) === hour && hours.filter(Boolean).length >= 2
        ? "前回はこの時間帯が一番でしたね"
        : "前回もこの時間に釣れましたね";
}

getPastTripMessage(){

    if(this.pastTrips.length === 0){

        return null;

    }

    const lastTrip =
        this.pastTrips[
            this.pastTrips.length - 1
        ];

    if(!lastTrip){

        return null;

    }

    if(lastTrip.endCount >= 500){

    const messages = [

        `前回は${lastTrip.endCount}匹でしたね。`,

        `忘れられない一日でしたね。`,

        `${lastTrip.endCount}匹釣れた日を思い出します。`

    ];

    return this.selectPastMessage(
    messages
);

}


    if(lastTrip.endCount >= 100){

    const messages = [

        `前回は${lastTrip.endCount}匹でしたね。`,

        `今日はどうなるでしょう。`,

        `${lastTrip.endCount}匹釣れた日を思い出します。`

    ];

    return this.selectPastMessage(
    messages
);

}

const messages = [

    `今日はどこまで伸びるでしょう。`,

    `${lastTrip.endCount}匹だった日もありましたね。`,

    `今日は違う流れになるかもしれませんね。`

];

return this.selectPastMessage(
    messages
);

}


// =========================
// 思い出メッセージ選択
// =========================

selectPastMessage(messages){

    // 最近3回
    const recent =
        this.pastMessageHistory.slice(-3);

    // 候補を絞る
    const candidates =
        messages.filter(
            msg => !recent.includes(msg)
        );

    let selected;

    if(candidates.length > 0){

        selected =
            candidates[
                Math.floor(
                    Math.random() *
                    candidates.length
                )
            ];

    }else{

        selected =
            messages[
                Math.floor(
                    Math.random() *
                    messages.length
                )
            ];

    }

    this.pastMessageHistory.push(selected);

    if(this.pastMessageHistory.length > 10){

        this.pastMessageHistory.shift();

    }

    return selected;

}


// =========================
// 前回との差
// =========================

getDifferenceFromLastTrip(){

    if(this.pastTrips.length === 0){

        return null;

    }

    const lastTrip =
        this.pastTrips[
            this.pastTrips.length - 1
        ];

    if(!lastTrip){

        return null;

    }

    return this.totalCount - lastTrip.endCount;

}


// =========================
// 自発的な記憶想起
// 「そういえば…」機能
// =========================

generateRecallThought(){

    const now = Date.now();


    // =========================
    // 発言直後は思い出さない
    // =========================

    if(
        now - this.lastMessageTime < 180000
    ){

        return null;

    }



    // =========================
    // 考え中でない時は出さない
    // =========================

    if(
        this.thought.level < 30
    ){

        return null;

    }



    // =========================
    // 思い出す頻度制御
    // =========================

    let recallChance = 0.15;


    // 長時間静かな時は思い出しやすい

    const silence =
        (now - this.lastCatchTime) / 1000;


    if(
        silence > 180
    ){

        recallChance += 0.15;

    }


    // 記憶力人格補正

    const traits =
        this.getPersonalityTraits();


    if(traits && traits.memory){

        recallChance +=
            traits.memory / 500;

    }



    if(
        Math.random() >
        recallChance
    ){

        return null;

    }



    // =========================
    // 思い出候補
    // =========================

    let memories = [];



    // 過去釣行

    const past =
        this.getPastTripMessage();


    if(past){

        memories.push(past);

    }



    // 前回比較

    const previous =
        this.getPreviousTripMessage();


    if(previous){

        memories.push(previous);

    }



    // 通常記憶

    memories.push(

        "前にもこんな流れがありましたね"

    );


    memories.push(

        "こういう時間帯の動きを覚えてきました"

    );


    memories.push(

        "前もこんな流れでしたね"

    );



    // =========================
    // 記憶がなければ終了
    // =========================

    if(
        memories.length === 0
    ){

        return null;

    }



    // =========================
    // ひとつ選択
    // =========================

const shuffled =
    [...memories].sort(
        () => Math.random() - 0.5
    );


for(
    const memory of shuffled
){

    const already =
        this.speakHistory?.some(
            h =>
            h.message === memory
        );


    if(!already){

        return memory;

    }

}


return null;


}

// =========================
// 経験記憶から思い出す
// Ver2.52 調整版
// =========================

generateExperienceRecall(){
    const {trend} = this.fishingFlow();
    const candidates = {
        rise:["おっ、ペースが上がりましたね","さっきより賑やかですね"],
        return:["また動き始めましたね","静かな時間のあとに来ましたね"],
        steady:["いいペースが続いていますね","一匹ずつ、安定していますね"],
        slow:["少し間が空いてきましたね"]
    }[trend];
    if(!candidates) return null;

    const recentSpeak =
        this.speakHistory
            .slice(-10)
            .map(
                h=>h.message
            );


    const filtered =
        candidates.filter(
            m =>
            !recentSpeak.includes(m)
        );


    if(filtered.length === 0){

        return null;

    }



    return filtered[
        Math.floor(
            Math.random()
            *
            filtered.length
        )
    ];

}

// =========================
// 発話履歴保存
// Ver2.53 修正版
// =========================

rememberSpeak(
    message,
    reason
){

    if(!message){

        return;

    }


    const data = {

        message:message,

        reason:reason,

        time:Date.now()

    };


    // =========================
    // 内部発話履歴
    // =========================

    if(!this.speakHistory){

        this.speakHistory = [];

    }


    this.speakHistory.push(
        data
    );


    if(
        this.speakHistory.length > 20
    ){

        this.speakHistory.shift();

    }



    // =========================
    // 重複判定用履歴にも同期
    // =========================

    if(
        this.speechMemory &&
        this.speechMemory.history
    ){

        this.speechMemory.history.push(
            data
        );


        if(
            this.speechMemory.history.length > 20
        ){

            this.speechMemory.history.shift();

        }

    }


}

// =========================
// 思い出話の優先度補正
// =========================

getRecallPriorityBonus(){

    let bonus = 0;


    // 長く沈黙しているほど
    // 話題を出しやすくする

    const silence =
        (Date.now() - this.lastCatchTime)
        / 1000;


    if(
        silence > 180
    ){

        bonus += 20;

    }


    // 親密度が高いほど
    // 自然に話しかける

    if(
    this.personalityMemory &&
    this.personalityMemory.closeness != null
){

    bonus +=
        this.personalityMemory.closeness / 5;

}


    // 人格の記憶傾向

    const traits =
        this.getPersonalityTraits();


    if(
        traits &&
        traits.memory
    ){

        bonus +=
            traits.memory / 10;

    }


    return bonus;

}

// =========================
// 思い出発言判断
// =========================

getMemoryMessage(){


    const trips =
        this.pastTrips;



    // 過去データなし

    if(
        trips.length < 2
    ){

        return null;

    }



    const average =
        this.getPastAverage(trips);



    if(!average){

        return null;

    }



    // 今回が平均超え

if(
    this.totalCount > average * 1.5 &&
    this.totalCount > 100
){

        return this.getMessage(
            "memory_compare"
        );

    }



    // 一定数達成

    if(
        this.totalCount > 50 &&
        this.totalCount % 50 === 0
    ){

        return this.getMessage(
            "memory_record"
        );

    }



    return null;

}

getPastMemoryMessage(type){


    const messages = {


        better:[

            "前回を上回るペースですね",

            "最近の中でも良い展開ですね",

            "今日はいつもより良い流れですね",

            "いつもより少し速いペースですね",

            "今日の流れは格別ですね"

        ],



        worse:[

            "のんびり待つ日もいいですね",

            "前回より静かでも大丈夫ですよ",

            "次の一匹で流れが変わるかも",

            "今日はじっくりいきましょう",

            "前にもこんな静かな日がありましたね"

        ]

    };



    const list =
        messages[type];


    if(!list){

        return null;

    }


    return list[
        Math.floor(
            Math.random()*list.length
        )
    ];


}

// =========================
// 前回釣行比較メッセージ
// =========================

getPreviousTripMessage(){


    const lastTrip =
        this.pastTrips[
            this.pastTrips.length - 1
        ];


    if(!lastTrip){

        return null;

    }



    const today =
        this.totalCount;



    // 前回より伸びている

if(today > lastTrip.endCount){

    return "前回より良い流れですね";

}



    // 前回が好調だった場合

    if(
        lastTrip.endCount >= 500
    ){

return "前回の良い流れを思い出しますね。";

    }



    return null;


}

savePersonalityMemory(){
    if(this.restorePending) return;
    this.personalityMemory.trust = this.state.trust;
    try{
        localStorage.setItem("partnerMindMemory", JSON.stringify(this.personalityMemory));
    }catch(error){
        console.warn("相棒の成長を保存できませんでした", error);
    }


}

createTripMemory(){


    this.tripMemory.endCount =
        this.totalCount;


    let result = "normal";



    if(this.totalCount >= 500){

        result =
            "legend";

    }
    else if(this.totalCount >= 100){

        result =
            "good";

    }
    else if(this.totalCount < 20){

        result =
            "quiet";

    }



    this.tripMemory.mood =
        result;



    console.log(
    "今日の私の思い出",
    this.tripMemory
);

// =========================
// 重複釣行保存防止
// =========================

const lastTrip =
    this.pastTrips[
        this.pastTrips.length - 1
    ];


if(
    lastTrip &&
    lastTrip.date === this.tripMemory.date &&
    lastTrip.endCount === this.tripMemory.endCount
){

    console.log(
        "同じ釣行記録のため保存スキップ"
    );

    return this.tripMemory;

}


// =========================
// 過去履歴へ保存
// =========================

this.pastTrips.push({

    startCount:this.tripMemory.startCount,

    endCount:this.tripMemory.endCount,

    maxCount:this.tripMemory.maxCount,

    catchCount:this.tripMemory.catchCount,

    mood:this.tripMemory.mood,

    date:this.tripMemory.date

});


// 最新10回だけ保存

if(this.pastTrips.length > 10){

    this.pastTrips.shift();

}


// 保存

this.savePastTrips();



return this.tripMemory;


}


startThinking(){
    if(this.restorePending) return;


    if(
        this.thinkingState.running
    ){

        console.log(
            "PartnerMind 思考ループは起動済み"
        );

        return;

    }


    this.thinkingState.running = true;



    const loop = ()=>{
    if(this.restorePending) return;


        // =========================
        // カウンター画面確認
        // =========================

        if(!this.canChat() || this.catchBatches.left || this.catchBatches.right){

            setTimeout(
                loop,
                this.getNextThinkInterval()
            );

            return;

        }



        try{


            const thought = this.think();
            const now = Date.now();
            // 釣果が途切れた時だけ、次のタップを待たずに声をかける。
            if(this.waitingDue(now)){
                this.tripMemory.pendingSpeech = null;
                const message = this.getWaitingMessage();
                if(message){
                    this.milestones.lastIdle = now;
                    this.speak({speak:true, reason:"long_silence", message});
                    this.saveMilestones();
                    this.afterLongSilence = true;
                }else{
                    // 話題がなければ次の思考ループごとに再抽選しない。
                    this.waitUntil = now + partnerTiming.retry;
                }
            }else if(thought?.speak && thought.message){
                // 通常の話題はこれまでどおりカウント時に表示する。
                this.tripMemory.pendingSpeech = {...thought, queuedAt:now};
            }


        }
        catch(e){

            console.error(
                "PartnerMind思考エラー",
                e
            );

        }



        setTimeout(
            loop,
            this.getNextThinkInterval()
        );


    };



    setTimeout(
        loop,
        10000 + Math.random()*10000
    );


}

// =========================
// 釣行開始メッセージ
// Ver2.52
// =========================

startMessage(reunion){
    if(reunion) return { speak:true, reason:"start", message:reunion };
    const hour = new Date().getHours();
    if(this.habits?.morning && hour>=5 && hour<9 && Math.random()<0.35){
        return {speak:true,reason:"start",message:"今日も朝から一緒ですね！"};
    }


    const messages = [

        "私も楽しみにしていました",
        "今日も一緒に楽しみましょうね",

        "今日はどんな一日になるか楽しみですね",

        "準備万端、のんびり楽しみましょう",

        "今日の一匹が楽しみです",

        "新しい思い出を作っていきましょう"

    ];


    const message =
        messages[
            Math.floor(
                Math.random()
                *
                messages.length
            )
        ];



    const result = {

        speak:true,

        reason:"start",

        message:

            this.applyCloseness(
                message
            )

    };


    return result;

}


speak(result){
    if(this.restorePending) return;

    if(!result){

        console.log("speak() : result=null");

        return;

    }

    if(!result.speak){

        console.log(
            "speak() : speak=false",
            result.reason,
            result.message
        );

        return;

    }


// =========================
// 発言を記憶
// =========================

if(result.reason !== "start"){
    const spoken = this.milestones.spoken ||= [];
    spoken.push(Date.now());
    if(spoken.length > 5) spoken.shift();
}
this.rememberHighlight(result);
this.rememberSpeak(result.message, result.reason);

// =========================
// 人格経験を蓄積
// Ver2.52
// =========================

// 開始メッセージは経験値対象外

if(
    result.reason !== "start"
){

    this.personalityMemory.totalTalk++;

    this.addExperience(result.reason === "long_silence" ? 0.1 : 0.2);

}

// =========================
// 会話経験を記録
// =========================

this.conversationMemory.total++;


// 理由を記録

if(
    result.reason
){

    if(
        !this.conversationMemory.reasons[result.reason]
    ){

        this.conversationMemory.reasons[result.reason]=0;

    }


    this.conversationMemory.reasons[result.reason]++;

}



// 話題を記録

const talkTopic =
    this.getMessageTopic(
        result.message
    );


if(
    talkTopic !== "other"
){


    if(
        !this.conversationMemory.topics[talkTopic]
    ){

        this.conversationMemory.topics[talkTopic]=0;

    }


    this.conversationMemory.topics[talkTopic]++;

}


// =========================
// 親密度成長
// =========================

// 発言による親密度上昇

let closenessGain = 0;


// 開始挨拶は親密度対象外

if(
    result.reason !== "start"
){

    closenessGain = 0.01;

}


// 思い出系は少し大きく成長

if(
    result.reason === "memory" ||
    result.reason === "previous_trip"
){

    closenessGain = 0.15;

}


// 特別な記録

if(
    result.reason === "record_break"
){

    closenessGain = 0.3;
    this.growBond("record");

}


this.personalityMemory.closeness +=
    closenessGain;



this.personalityMemory.closeness =
    Math.min(
        this.personalityMemory.closeness,
        100
    );


// 上限
if(
    this.personalityMemory.closeness > 100
){

    this.personalityMemory.closeness = 100;

}



// 最新10件だけ保持

if(
    this.speechMemory.history.length > 20
){

    this.speechMemory.history.shift();

}


// 最終発言時間

this.speechMemory.lastTime =
    Date.now();

this.lastMessageTime =
    Date.now();

// =========================
// 発言疲労追加
// =========================

this.speechControl.fatigue += 40;


// 連続発言防止

this.speechControl.fatigue =
    Math.min(
        this.speechControl.fatigue,
        100
    );

// =========================
// 興味度更新
// =========================

this.updateReasonInterest(
    result.reason
);

// =========================
// 今回の思考を記録
// =========================

this.lastReason = result.reason;

this.lastThought = {

    topic : this.focus.topic,

    reason : result.reason,

    message : result.message,

    time : Date.now()

};

// =========================
// 思考リセット
// =========================

this.thought.level = 0;


if(
    result.reason === "record_break"
){

    this.tripMemory.recordGoal = null;
    this.tripMemory.recordAnnounced = true;

    this.personalityMemory.recordAnnounced = true;

    this.savePersonalityMemory();

}

// =========================
// 話したテーマを記憶
// =========================

const topic =
    this.getMessageTopic(
        result.message
    );


if(topic !== "other"){

    // 同じ話題も直近の発言順に積む。
    this.topicMemory.push(topic);

// =========================
// 最近多い話題を記憶
// =========================

this.personalityMemory.favoriteTopic =
    topic;


}

// =========================
// 人格記憶保存
// =========================

this.savePersonalityMemory();

localStorage.setItem(

    "partnerMindConversation",

    JSON.stringify(
        this.conversationMemory
    )

);

// =========================
// 話題切替記録
// =========================

const currentTopic =
    this.getReasonTopic(result.reason);

if(currentTopic === this.topicSwitch.lastTopic){

    this.topicSwitch.sameCount++;

}else{

    this.topicSwitch.lastTopic = currentTopic;

    this.topicSwitch.sameCount = 1;

}

// 最新5テーマだけ保持

if(this.topicMemory.length > 5){

    this.topicMemory.shift();

}


    PartnerMind.showPartnerMessage(result.message, undefined, true);
}

// 相棒と送信通知が使う表示欄は1つ。前の発言の予約をすべて解除する。
static showPartnerMessage(msg, duration, isSpeech = false){
    const bar = document.querySelector(".info-placeholder-text");
    if(!bar) return;

    const previous = PartnerMind.displayTimers;
    if(previous){
        clearTimeout(previous.scroll);
        clearTimeout(previous.hide);
        clearTimeout(previous.reset);
    }
    const timers = PartnerMind.displayTimers = { isSpeech };
    const fade = "opacity .5s ease-in-out";
    bar.style.transition = fade;
    bar.style.transform = "translateX(0)";
    bar.classList.remove("show", "scroll-text");
    bar.textContent = msg;

    const frame = bar.parentElement;
    const style = getComputedStyle(frame);
    const width = frame.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const overflow = width > 0 ? Math.max(0, bar.scrollWidth - width) : 0;
    bar.classList.add("show");

    const delay = 3000;
    const travel = 8000;
    const hold = 2000;
    const visible = duration ?? (overflow ? delay + travel + hold : 8000);

    if(overflow){
        // 明示的な表示時間がある送信通知も末尾まで見せる。
        const scrollTime = Math.min(travel, visible - delay - hold);
        if(scrollTime > 0){
            timers.scroll = setTimeout(()=>{
                bar.style.transition = fade + ", transform " + scrollTime + "ms linear";
                bar.style.transform = "translateX(-" + overflow + "px)";
            }, delay);
        }
    }

    if(visible > 0){
        timers.hide = setTimeout(()=>{
            bar.classList.remove("show", "scroll-text");
            if(overflow){
                timers.reset = setTimeout(()=>{
                    bar.style.transition = fade;
                    bar.style.transform = "translateX(0)";
                }, 500);
            }
        }, visible);
    }
}


}

/*
    状態保持
    保存・削除・ダイアログ側との互換用
*/
let totalCounts = 0;
let lastCountTime = Date.now();



/*
    カウンターからの加算通知（旧API互換）
*/
function updateInfoBar(count, side, sideCount){

    totalCounts = count;

    lastCountTime = Date.now();


    window.partnerMind?.observe(count, side, sideCount);
}




/*
    初期メッセージ
    PartnerMind側で管理するため
    空処理にする
*/
function initPartnerMessage(){

    console.log(
        "初期メッセージはPartnerMind側で管理"
    );

}

/*
    再スタート互換
*/
function initRestartMessage(){

    initPartnerMessage();

}



/*
    保存・削除系互換用
*/
function getPartnerState(){

    return {

        totalCounts: totalCounts,

        lastCountTime: lastCountTime

    };

}



function resetPartnerState(){

    totalCounts = 0;

    lastCountTime = Date.now();

}






window.addEventListener("DOMContentLoaded", () => {


const initialCount =
    (typeof soloCounter !== "undefined")
        ? soloCounter.count
        : 0;


window.partnerMind =
    new PartnerMind(initialCount);



console.log(
    "PartnerMind 待機状態"
);


});
