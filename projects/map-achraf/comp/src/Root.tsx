import {Composition} from 'remotion';
import {AchrafMap} from './AchrafMap';
import {AchrafMap3D} from './AchrafMap3D';

export const Root = () => (
	<>
	<Composition
		id="AchrafMap3D"
		component={AchrafMap3D}
		durationInFrames={240}
		fps={30}
		width={1080}
		height={1920}
	/>
	<Composition
		id="AchrafMap"
		component={AchrafMap}
		durationInFrames={210}
		fps={30}
		width={1080}
		height={1920}
	/>
	</>
);
