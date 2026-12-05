import {Composition} from 'remotion';
import {AchrafMap} from './AchrafMap';

export const Root = () => (
	<Composition
		id="AchrafMap"
		component={AchrafMap}
		durationInFrames={210}
		fps={30}
		width={1080}
		height={1920}
	/>
);
