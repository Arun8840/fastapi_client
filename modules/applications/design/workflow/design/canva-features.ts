import { FitViewOptions } from "@xyflow/react";
import stepNode from "../nodes/step-node";


export const edgeOptions = {
 animated: true,

}

export const fitViewOptions: FitViewOptions = {
 padding: '5%',
 minZoom: 0.1,
 maxZoom: 1,

};

export const nodeTypes = {
 step: stepNode
}
