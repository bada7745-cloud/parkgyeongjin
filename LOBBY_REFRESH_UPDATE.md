# Home refresh 0.18.0

The lobby now owns a vertical scroll viewport below the fixed header. Its content grid grows naturally, removing fixed-height clipping and independent scroll traps in the play column. All six menu buttons, help/install links, the new background selector and the final information section are reachable in portrait and short landscape viewports. An overflow cue disappears at the bottom. The battle canvas and gesture controls remain separate.

Four original environment images replace the fixed nighttime home cover: sunrise floating islands, tropical daytime islands, sunset sky harbor and a moonlit crystal grove. A random scene is selected on launch and when returning from battle, excluding the last selection; the last scene is stored locally. A background-change button offers another random choice. The artwork is cropped from an original generated atlas and encoded as four cached WebP files (approximately 400 KB combined).

The home play column includes a daily preparation summary: daily mission progress, the number of affordable hero/weapon upgrades and remaining rewarded Worm Stack runs. Buttons lead to their existing destinations. A compact tips panel explains supply pickup, free rope, map-targeted strikes, upgrade activation and arcade rewards. Existing inventory and progression are preserved.

Validation: all 132 Node tests pass; browser integration checks all four scenes, non-repetition, reload/return randomization, real touch swipes, wheel scrolling, final-content reachability, menu entry and battle controls at 844x390, 568x320, 390x844, 360x640 and 1280x720. Reinforcement integration tests cover purchases, upgrades, tower rewards, shard pickups and targeted bombardment. Physical phone testing was not performed.
