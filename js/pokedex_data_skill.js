//━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//スキルのデータ
//━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const SKILL_ENERGY_COOK_CHANCE_1 = 900; //FB抜き最上位レシピを100,000(最上位90,000と詰め込み食材)、+0%時、10%大成功するとして、(162,000 - 99,000) / 70 = 900
const SKILL_ENERGY_COOK_EXPAND_1 = 120; //鍋拡張1個あたりFB抜き (適当)
const SKILL_ENERGY_HEAL_1        = 120; //適当
const SKILL_ENERGY_OTHER_BERRY_1 = 154; //キーのみ（平均的）のLv70
const SKILL_ENERGY_SUPPORT_1     = 587; //FB抜きで日給30万(ジュペッタ(きのみS スピM 好物: 68,300)を4体で273,200、もう1体を20,000、おてつだい回数計500回の時で想定
//const SKILL_ENERGY_ADJUST        = 1;   //Lv70の時の日給を前提にしているが、雑にLv100の時の数値にしたいときに使う

//未実装: カバー(スキル再抽選)
const SKILL_FUNC_ENEGRY_GET = (table, poke, expectionDay, skillLv, option1) => {
    //option1はフィールドボーナス
    const index = SKILL_FUNC_GET_INDEX(table, skillLv);
    return table[index] * expectionDay * (1 + option1);
}

const SKILL_FUNC_OTE_SUPPORT = (table, poke, expectionDay, skillLv, option1) => {
    //option1はフィールドボーナス
    const index = SKILL_FUNC_GET_INDEX(table, skillLv);
    return SKILL_ENERGY_SUPPORT_1 * table[index] * expectionDay * (1 + option1);
}

const SKILL_FUNC_OTE_BOOST = (table, poke, expectionDay, skillLv, option1) => {
    //option1はフィールドボーナス
    const index = SKILL_FUNC_GET_INDEX(table, skillLv);
    return SKILL_ENERGY_SUPPORT_1 * table[index] * 5 * expectionDay * (1 + option1);
}

const SKILL_FUNC_BERRYBURST = (table1, table2, poke, expectionDay, skillLv, option1) => {
    //option1は[自分のきのみエナジー, フィールドボーナス]の配列
    const index = SKILL_FUNC_GET_INDEX(table1, skillLv);

    const selfPow  = option1[0] * table1[index];
    const otherPow = SKILL_ENERGY_OTHER_BERRY_1 * table2[index] * 4;    //自分以外のメンバー4人
    return (selfPow + otherPow) * expectionDay * (1 + option1[1]);
}

const SKILL_FUNC_ENEGRY_COOKCHANCE = (table, poke, expectionDay, skillLv, option1) => {
    const index = SKILL_FUNC_GET_INDEX(table, skillLv);
    return SKILL_ENERGY_COOK_CHANCE_1 * table[index] * expectionDay * (1 + option1);
}

const SKILL_FUNC_ENEGRY_COOKEXPAND = (table, poke, expectionDay, skillLv, option1) => {
    const index = SKILL_FUNC_GET_INDEX(table, skillLv);
    return SKILL_ENERGY_COOK_EXPAND_1 * table[index] * expectionDay * (1 + option1);
}

const SKILL_FUNC_ENEGRY_HEAL = (table, poke, expectionDay, skillLv, option1) => {
    const index = SKILL_FUNC_GET_INDEX(table, skillLv);    
    const ownHealMax = 92;     //96あれば16時間分を賄える

    if (["げんきチャージS"].includes(poke.skill)){        
        const value = SKILL_ENERGY_HEAL_1 * table[index] * expectionDay * (1 + option1);
        const valueMax = SKILL_ENERGY_HEAL_1 * ownHealMax * (1 + option1);

        return (value < valueMax) ? value : valueMax;
    }
    else if (["つきのひかり"].includes(poke.skill)){
        //大成功:45% 大成功時、メンバーを約半分回復  (0.225分は評価すべき)
        const value = SKILL_ENERGY_HEAL_1 * table[index] * expectionDay * (1 + option1);                    
        const valueMax = SKILL_ENERGY_HEAL_1 * ownHealMax * (1 + option1);
        const memberValeu = value * 0.225;
        return ((value < valueMax) ? value : valueMax) + memberValeu;
    }
    return SKILL_ENERGY_HEAL_1 * table[index] * expectionDay * (1 + option1);
}

const SKILL_FUNC_ENEGRY_HEAL_CHARGE = (table, poke, expectionDay, skillLv, option1) => {
    const index = SKILL_FUNC_GET_INDEX(table, skillLv);
    return SKILL_ENERGY_HEAL_1 * table[index] * expectionDay * (1 + option1);
}
const SKILL_FUNC_ENEGRY_SKILLCOPY = (table, poke, expectionDay, skillLv, option1) => {
    const chancePow = 0.5  * SKILL_FUNC_ENEGRY_COOKCHANCE(SKILL_DATA["料理チャンスS"].skillTable, poke, expectionDay, skillLv, option1);
    const healPow   = 0.25 * SKILL_FUNC_ENEGRY_HEAL(SKILL_DATA["げんきオールS"].skillTable.map(x => x * 5), poke, expectionDay, skillLv, option1);
    const energyPow = 0.25 * SKILL_FUNC_ENEGRY_GET(SKILL_DATA["エナジーチャージS"].skillTable, poke, expectionDay, skillLv, option1);
    return chancePow + healPow + energyPow;
}

const SKILL_FUNC_ENEGRY_METRONOME = (table, poke, expectionDay, skillLv, option1) => {
    return SKILL_DATA["エナジーチャージS"].energyGainFunc(poke, expectionDay, skillLv, option1) * 1.1;
}

const SKILL_FUNC_GET_INDEX = (table, skillLv) => (skillLv > table.length) ? table.length - 1 : skillLv - 1;


const SKILL_DATA = {
//━エナチャ関連━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
            "エナジーチャージS"                 : (() => {
                const skillTable = [400, 569, 785, 1083, 1496, 2066, 3212];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => SKILL_FUNC_ENEGRY_GET(skillTable, poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(), 
            "エナジーチャージS(ランダム)"       : (() => {
                const skillTable = [500, 712, 982, 1354, 1870, 2583, 4015];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => SKILL_FUNC_ENEGRY_GET(skillTable, poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(), 
            "たくわえる(エナジーチャージS)"     : (() => {
                const skillTable = [554, 788, 1087, 1501, 2072, 2863, 4159];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => SKILL_FUNC_ENEGRY_GET(skillTable, poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(), 
            "エナジーチャージM"                 : (() => {
                const skillTable = [880, 1251, 1726, 2383, 3290, 4546, 6858];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => SKILL_FUNC_ENEGRY_GET(skillTable, poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(),
            "ナイトメア(エナジーチャージM)"     : (() => {
                const skillTable = [2640, 3753, 5178, 7149, 9870, 13638, 18515];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => SKILL_FUNC_ENEGRY_GET(skillTable, poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(), 

//━きのバ関連━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
            "きのみバースト"                    : (() => {
                const skillTable  = [11, 14, 21, 24, 27, 30];
                const skillTable2 = [ 1,  2,  2,  3,  4,  5];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0,
                        berryGainFunc : (poke, expectionDay, skillLv = 1, option1 = [1, 0]) => SKILL_FUNC_BERRYBURST(skillTable, skillTable2, poke, expectionDay, skillLv, option1)
                    }
                })(), 
            "ばけのかわ(きのみバースト)"        : (() => {
                const skillTable =  [8, 10, 15, 17, 19, 21];
                const skillTable2 = [1,  2,  2,  3,  4,  5];
                const successRate = 0.18;
                
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0,
                        berryGainFunc :  (poke, expectionDay, skillLv = 1, option1 = [1, 0]) => {
                            const normalRate = 1 - successRate;
                            const t1 = skillTable.map(v => v * normalRate + (v * successRate * 3));
                            const t2 = skillTable2.map(v => v * normalRate + (v * successRate * 3));
                            
                            return SKILL_FUNC_BERRYBURST(t1, t2, poke, expectionDay, skillLv, option1);
                        }
                    }
                })(), 
            "りゅうせいぐん(きのみバースト)"     : (() => {
                const skillTable = [   //自分のきのみ
                    [12, 14, 18, 18, 20],
                    [21, 24, 29, 30, 33],
                    [29, 29, 35, 37, 41],
                    [38, 39, 42, 45, 49],
                    [43, 44, 48, 49, 53],
                    [48, 50, 55, 55, 58]
                ];
                const skillTable2 = [   //他のメンバーのきのみ
                    [1, 1, 1, 2, 2],
                    [1, 1, 1, 2, 2],
                    [1, 2, 2, 3, 3],
                    [1, 2, 3, 4, 4],
                    [2, 3, 4, 5, 5],
                    [3, 4, 4, 5, 5]
                ];
                const additionalWithSis = [2, 4, 6, 8, 9, 10];
                const typeCount = 3;
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0,
                        berryGainFunc :  (poke, expectionDay, skillLv = 1, option1 = [1, 0]) => {
                            const t1 = skillTable.map((v, i) => v[typeCount - 1] + additionalWithSis[typeCount - 1]);
                            const t2 = skillTable2.map((v, i) => v[typeCount - 1]);
                            return SKILL_FUNC_BERRYBURST(t1, t2, poke, expectionDay, skillLv, option1);
                        }
                    }
                })(),
//━料理関連━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
            "オールマイティー"                  : (() => {
                const skillTable = [4, 5, 6, 7, 8, 10, 10, 10];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => SKILL_FUNC_ENEGRY_COOKCHANCE(skillTable, poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(), 

            
            "料理チャンスS"                     : (() => {
                const skillTable = [4, 5, 6, 7, 8, 10];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => SKILL_FUNC_ENEGRY_COOKCHANCE(skillTable, poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(), 
             "ビルドアップ(料理アシストS)"       : (() => {
                const skillTable =  [6, 8, 11, 14, 17, 21, 24];
                const skillTable2 = [1, 2,  2,  3,  3,  4,  5]
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : (poke, expectionDay, skillLv = 1, option1 = 0) => {     
                            const index = SKILL_FUNC_GET_INDEX(skillTable, skillLv);
                            return [{food: "その他", num: skillTable[index] * expectionDay}];
                        },
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => SKILL_FUNC_ENEGRY_COOKCHANCE(skillTable2, poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(), 
            "料理パワーアップS"                 : (() => {
                const skillTable = [7, 10, 12, 17, 22, 27, 31];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => SKILL_FUNC_ENEGRY_COOKEXPAND(skillTable, poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(), 
            "マイナス(料理パワーアップS)"       : (() => {
                const skillTable = [5, 7, 9, 12, 16, 20, 24];
                const skillTable_heal = [8, 10, 13, 17, 23, 30, 35];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 
                              SKILL_FUNC_ENEGRY_COOKEXPAND(skillTable, poke, expectionDay, skillLv, option1)
                            + SKILL_FUNC_ENEGRY_HEAL(skillTable_heal, poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(), 

            "マジカルフレイム(料理アドバンスS)"     : (() => {
                const skillTable  = [7, 10, 12, 17, 22, 27, 31];
                const skillTable2 = [1,  2,  2,  3,  3,  4,  5];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 
                              SKILL_FUNC_ENEGRY_COOKEXPAND(skillTable, poke, expectionDay, skillLv, option1)
                            + SKILL_FUNC_ENEGRY_COOKCHANCE(skillTable2, poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(),
//━おてサポ関連━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
            "おてつだいサポートS"               : (() => {
                const skillTable = [6, 7, 8, 9, 10, 11, 12];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => SKILL_FUNC_OTE_SUPPORT(skillTable, poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(),
            "おてつだいカバーS"               : (() => {
                const skillTable  = [3,3,4,4,5,6,7];
                const skillTable2 = [1,2,2,3,4,5,6]
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => SKILL_FUNC_OTE_SUPPORT(skillTable, poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(),
            "おてつだいブースト(でんき)"        : (() => {
                const skillTable = [
                    [2, 2, 3, 4, 6],
                    [3, 3, 4, 5, 7],
                    [3, 3, 5, 6, 8],
                    [4, 4, 6, 7, 9],
                    [4, 5, 7, 8, 10],
                    [5, 6, 8, 9, 11]
                ];
                const typeCount = 3;
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv= 1, option1 = 0) => SKILL_FUNC_OTE_SUPPORT(skillTable.map((v, i) => v[typeCount - 1] * 5), poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(),
            "おてつだいブースト(ほのお)"        : (() => {
                const skillTable = [
                    [2, 2, 3, 4, 6],
                    [3, 3, 4, 5, 7],
                    [3, 3, 5, 6, 8],
                    [4, 4, 6, 7, 9],
                    [4, 5, 7, 8, 10],
                    [5, 6, 8, 9, 11]
                ];
                const typeCount = 3;
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv= 1, option1 = 0) => SKILL_FUNC_OTE_SUPPORT(skillTable.map((v, i) => v[typeCount - 1] * 5), poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(),
            "おてつだいブースト(みず)"          : (() => {
            const skillTable = [
                    [2, 2, 3, 4, 6],
                    [3, 3, 4, 5, 7],
                    [3, 3, 5, 6, 8],
                    [4, 4, 6, 7, 9],
                    [4, 5, 7, 8, 10],
                    [5, 6, 8, 9, 11]
                ];
                const typeCount = 3;
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv= 1, option1 = 0) => SKILL_FUNC_OTE_SUPPORT(skillTable.map((v, i) => v[typeCount - 1] * 5), poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(),












//━ヒール関連━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
            "げんきエールS"                     : (() => {
                const skillTable = [12, 15, 20, 25, 33, 44];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => SKILL_FUNC_ENEGRY_HEAL(skillTable, poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(), 
            "ほっぺすりすり(げんきエールS)"     : (() => {
                const skillTable = [9, 12, 16, 20, 27, 35];
                const skillTable2 = [2, 3, 4, 5, 6, 7];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => SKILL_FUNC_ENEGRY_HEAL(skillTable, poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(), 
            "いやしのはどう(げんきエールS)"     : (() => {
                const skillTable         = [6, 8, 10, 13, 17, 22];
                const skillTable2        = [1, 2,  2,  3,  4,  4];
                const additionalWithBro  = [1, 1,  2,  2,  2,  3];
                const typeCount = 3;
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => {
                            const healPower = SKILL_FUNC_ENEGRY_HEAL(skillTable.map(x => x * 2), poke, expectionDay, skillLv, option1);
                            const t = skillTable2.map((v, i) => v + additionalWithBro[typeCount - 1]);
                            const supportPower = SKILL_FUNC_OTE_SUPPORT(t, poke, expectionDay, skillLv, option1);
                            return healPower + supportPower;
                        },
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(),
            "げんきオールS"                     : (() => {
                const skillTable = [5, 7, 9, 11.4, 15, 18.1];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => SKILL_FUNC_ENEGRY_HEAL(skillTable.map(x => x * 5), poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(), 
            "みかづきのいのり(げんきオールS)"   : (() => {
                const skillTable = [2, 3, 4, 5, 7, 9];
                const skillTable2 = [   //自分のきのみ
                    [5, 7,    9, 12, 14],
                    [9, 12,  15, 16, 19],
                    [13, 17, 18, 20, 24],
                    [17, 19, 25, 28, 29],
                    [21, 24, 27, 28, 30],
                    [25, 29, 30, 31, 32]
                ];
                const skillTable3 = [   //他のメンバーのきのみ
                    [1, 1, 1, 1, 2],
                    [1, 1, 1, 2, 3],
                    [1, 1, 2, 3, 4],
                    [1, 2, 2, 3, 5],
                    [1, 2, 3, 5, 7],
                    [1, 2, 4, 6, 9]
                ];
                const typeCount = 3;
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => SKILL_FUNC_ENEGRY_HEAL(skillTable.map(x => x * 5), poke, expectionDay, skillLv, option1),
                        berryGainFunc : (poke, expectionDay, skillLv = 1, option1 = [1, 0]) => SKILL_FUNC_BERRYBURST(skillTable2[typeCount - 1], skillTable3[typeCount - 1], poke, expectionDay, skillLv, option1)
                    }
                })(), 
            "きのみジュース(げんきオールS)"     : (() => {
                const skillTable = [5, 7, 9, 11.4, 15, 18.1];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => SKILL_FUNC_ENEGRY_HEAL(skillTable.map(x => x * 5), poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(), 
            "げんきチャージS"                   : (() => {
                const skillTable = [12, 16.2, 21.2, 26.6, 33.6, 43.4];

                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,                        
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => SKILL_FUNC_ENEGRY_HEAL(skillTable, poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(), 
            "つきのひかり"                      : (() => {
                const skillTable =  [12, 16.2, 21.2, 26.6, 33.6, 43.4];
                const skillTable2 = [6.3, 7.7, 10.1,   13, 17.2, 22.8]
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => SKILL_FUNC_ENEGRY_HEAL(skillTable.map((v, i) => v + skillTable2[i]), poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(), 


//━スキルコピー関連━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
            "へんしん(スキルコピー)"            : (() => {
                const skillTable = [1, 2, 3, 4, 5, 6, 7];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => SKILL_FUNC_ENEGRY_SKILLCOPY(skillTable, poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(), 
            "ものまね(スキルコピー)"            : (() => {
                const skillTable = [1, 2, 3, 4, 5, 6, 7];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => SKILL_FUNC_ENEGRY_SKILLCOPY(skillTable, poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(), 
            "ゆびをふる"                        : (() => {
                const skillTable = [1, 2, 3, 4, 5, 6, 7];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => SKILL_FUNC_ENEGRY_METRONOME(skillTable, poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(), 


//━ゆめのカケラゲット関連━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
            "ゆめのかけらゲットS"               : (() => {
                const skillTable = [240, 340, 480, 670, 920, 1260, 1800, 2500];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0,
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(),
            "はどうだん(ゆめのかけらゲットS)"   : (() => {
                const skillTable        = [240, 340, 480, 670, 920, 1260, 1800, 2500];
                const skillTable_energy = [200, 285, 393, 542, 748, 1033, 1501, 2042];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => SKILL_FUNC_ENEGRY_GET(skillTable_energy, poke, expectionDay, skillLv, option1),
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(), 
            "ゆめのかけらゲットS(ランダム)"     : (() => {
                const skillTable = [300, 425, 600, 837.5, 1150, 1575, 2250, 2875];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0,
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(), 


//━食材ゲット・セレクト関連━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
            "食材ゲットS"                       : (() => {
                const skillTable = [6, 8, 11, 14, 17, 21, 24];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : (poke, expectionDay, skillLv = 1, option1 = 0) => {
                            const index = SKILL_FUNC_GET_INDEX(skillTable, skillLv); 
                            return [{food: "その他", num: skillTable[index] * expectionDay}];
                        },
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0,
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(), 
            "プラス(食材ゲットS)"               : (() => {
                const skillTableCommon = [5,7,9,11,13,16,18];
                const skillTable =      [6,7,8,9,10,11,12];
                const skillTable2 =      [6,7,9,10,12,13,14];
                return {
                        skillTable: skillTable,
                    getMaxLv: () => skillTable.length,
                    foodGainFunc  : (poke, expectionDay, skillLv = 1, option1 = 0) => { 
                        const food = poke.foods[0].name;
                        const index = SKILL_FUNC_GET_INDEX(skillTable, skillLv); 
                        const num  = (food == "めざましコーヒー") ? skillTable[index] 
                                    : (food == "モーモーミルク") ? skillTable2[index]  : 999;                   
                        return [{food: food, num: num * expectionDay}, {food:"その他", num: skillTableCommon[index] * expectionDay}];
                    },
                    energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0,
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                }
            })(),
            "プレゼント(食材ゲットS)"           : (() => {
                const skillTable = [4, 6, 8, 10, 12, 15, 17];
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : (poke, expectionDay, skillLv = 1, option1 = 0) => {   
                            const index = SKILL_FUNC_GET_INDEX(skillTable, skillLv);
                            return [{food: "その他", num: skillTable[index] * expectionDay}];
                        },
                        energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0,
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(), 
            "食材セレクトS"                     : (() =>{
                const skillTable = [5,6,8,11,13,16,18];
                return {
                        skillTable: skillTable,
                    getMaxLv: () => skillTable.length,
                    foodGainFunc  : (poke, expectionDay, skillLv = 1, option1 = 0) => {
                        //そのうち、スキルレベル対応させよう！     
                        const index = SKILL_FUNC_GET_INDEX(skillTable, skillLv);           
                        const expectionPerFood = skillTable[index] / poke.foods.length;
                        return poke.foods.map(f => ({food: f.name, num: expectionPerFood * expectionDay}));
                    },
                    energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0,
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                }
            })(), 
            "きょううん(食材セレクトS)"         : (() => {
                const skillTable = [5,6,8,11,13,16,18];
                return {
                        skillTable: skillTable,
                    getMaxLv: () => skillTable.length,
                        foodGainFunc  : (poke, expectionDay, skillLv = 1, option1 = 0) => {
                        //そのうち、スキルレベル対応させよう
                        // 大成功16%で、 18 * 0.84 + 36 * 0.16 = 22.88 で計算       
                        const index = SKILL_FUNC_GET_INDEX(skillTable, skillLv);
                        const normalExpection = skillTable[index];
                        const expectionPerFood = (normalExpection * 0.84) / 4;             
                        return [
                            {food: "あじわいキノコ", num: expectionPerFood * expectionDay},
                            {food: "マメミート", num: expectionPerFood * expectionDay},
                            {food: "ワカクサ大豆", num: expectionPerFood * expectionDay},
                            {food: "めざましコーヒー", num: expectionPerFood * expectionDay}
                        ];
                    },
                    energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0,
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(),
            "かいりきバサミ(食材セレクトS)"     : (() => {
                const skillTable = [5,6,8,11,13,16,18];
                return {
                        skillTable: skillTable,
                    getMaxLv: () => skillTable.length,
                        foodGainFunc  : (poke, expectionDay, skillLv= 1, option1 = 0) => {
                        //そのうち、スキルレベル対応させよう
                        // 大成功16%で、 18 * 0.84 + 36 * 0.16 = 22.88 で計算       
                        const index = SKILL_FUNC_GET_INDEX(skillTable, skillLv);
                        const normalExpection = skillTable[index];
                        const expectionPerFood = ((normalExpection * 0.84) + (normalExpection * 2 * 0.16)) / 4;             
                        return [
                            {food: "ピュアなオイル", num: expectionPerFood * expectionDay},
                            {food: "ワカクサコーン", num: expectionPerFood * expectionDay},
                            {food: "あんみんトマト", num: expectionPerFood * expectionDay},
                            {food: "ほっこりポテト", num: expectionPerFood * expectionDay}
                        ];
                    },
                    energyGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0,
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(),


//━その他━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
            "サイコブレイク(きのみゾーン)"     : (() => {
                const skillTable  = [1408, 2002, 2762, 3813, 5264, 7274];
                const skillTable2 = [0.6,   0.8,  1.0,  1.2,  1.6,  1.7]
                return {
                        skillTable: skillTable,
                        getMaxLv: () => skillTable.length,
                        foodGainFunc  : undefined,
                        energyGainFunc: (poke, expectionDay, skillLv= 1, option1 = 0) => 0,
                        berryGainFunc: (poke, expectionDay, skillLv = 1, option1 = 0) => 0
                    }
                })(),


        };