import { usePluginData } from "@docusaurus/useGlobalData";
import _ from "lodash";

export default function useGameData(path:string): any {
	const data = usePluginData('game-data');
	return _.get(data, path.split(/[\/\\]/g));
}
