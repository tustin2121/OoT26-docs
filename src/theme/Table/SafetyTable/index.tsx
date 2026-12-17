import React, {type ReactNode} from 'react';
import Link from '@docusaurus/Link';




interface SafetyData {
	func: string;
	flags: number;
	desc?: string;
};

const SAFETY_FLAGS = {
	'Minigame'               : 0,  // a Challenge is in an IsMiniGame step
	'Active'                 : 3,  // a safety section is active
	'Check Area'             : 5,  // IsCheckSafetyArea
	'Disable Save'           : 6,  // IsDisableSave
	'Disable Warp'           : 7,  // IsDisableWarp
	'Disable Auto Placement' : 8,  // IsDisableAutoPlacement
	'Disable Treasure Box'   : 9,  // IsDisableOpenTreasureBox
	'Disable Grab'           : 10, // IsDisableGrab
	'Disable Boot'           : 11, // IsDisableBoot
	'Disable Time'           : 12, // IsDisableTimeProgress
	'Save When End'          : 13, // DoSaveWhenEnd
	'Disable Loading Pause'  : 14, // IsDisableLoadingPause
	'No Temp Save Error'     : 15, // IsNoDispErrorForTemporarySave
};

const DATA:SafetyData[] = [
	// { func:'0x00000000',                      flags: 0x0040,  },
	{ func:'Common_ShutterEnemy',                flags: 0x28C8, desc:'Locked in with enemy' }, // lizalfos in Dc count
	{ func:'Common_DisableWarp',                 flags: 0x28C8, desc:'After boss fight blue warp' },
	{ func:'Get_StoneOfForest',                  flags: 0x2CE8, desc:'Gohma' },
	{ func:'SageOfSpirit',                       flags: 0x2CE8, desc:'Twinrova' },
	{ func:'SageOfFire',                         flags: 0x2CE8, desc:'Volvagia' },
	{ func:'SageOfWater_MiddleBoss',             flags: 0x2CC8, desc:'Dark Link' },
	{ func:'SageOfWater',                        flags: 0x2CE8, desc:'Morpha' },
	{ func:'SageOfForest',                       flags: 0x2CE8, desc:'Phantom Ganon' },
	{ func:'SageOfShadow',                       flags: 0x2CE8, desc:'Bongo' },
	{ func:'MiniGame',                           flags: 0x04C8, desc:'Chest Minigame, Bombchu game' },
	{ func:'MiniGame_TimeStop',                  flags: 0x14C8, desc:'Shooting Gallery' },
	{ func:'Market_Item_Bottle_TutorialEvent',   flags: 0x2CE8, desc:'Bottle Tutorial' },
	{ func:'Get_StoneOfWater_MiddleBoss',        flags: 0x2CE8, desc:'Miniboss' },
	{ func:'Get_StoneOfForest',                  flags: 0x2CE8, desc:'Phantom Ganon' },
	{ func:'Get_StoneOfFire',                    flags: 0x2CE8, desc:'KD' },
	{ func:'Get_StoneOfWater',                   flags: 0x2CE8, desc:'Baranade' },
	{ func:'DoorOfTime',                         flags: 0x2CE8, desc:'Ocarina of Time Cutscene' },
	{ func:'Get_Epona',                          flags: 0x3CE8, desc:`Ingo's Horseriding` },
	{ func:'Defeat_Ganon',                       flags: 0x2CE8, },
];

function mark(num:number, flag:number) {
	if ((num & (1 << flag)) !== 0) return <><span className='glitch-yes'>&#x2713;</span></>;
	return <></>;
}

export default function SafetyTable(): ReactNode {
	return (<>
		<table>
			<thead>
				<tr>
					<th className='sticky-col'>Safety Situation</th>
					<th></th>
					{Object.keys(SAFETY_FLAGS).map((name)=>(
						<th style={{textAlign: 'center'}}>{name}</th>
					))}
				</tr>
			</thead>
			<tbody>
				{DATA.map((row)=>(
					<tr>
						<td className='sticky-col'>{row.func}</td>
						<td>0x{row.flags.toString(16).toUpperCase()}</td>
						{(Object.keys(SAFETY_FLAGS) as Array<keyof typeof SAFETY_FLAGS>).map((name)=>(
							<th style={{textAlign: 'center'}}>
								{mark(row.flags, SAFETY_FLAGS[name])}
							</th>
						))}
					</tr>
				))}
			</tbody>
		</table>
	</>);
}
