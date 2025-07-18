/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

let lookup;
export const initialize = async (context) => {
	let requestIds = 0;
	const { port } = context;
	const pendingRequests = new Map();
	port.onmessage = (event) => {
		const { id, url } = event.data;
		pendingRequests.get(id)?.(url);
	};
	lookup = url => {
		// debugger;
		const myId = requestIds++;
		return new Promise((resolve) => {
			pendingRequests.set(myId, resolve);
			port.postMessage({ id: myId, url, });
		});
	};
};
export const resolve = async (specifier, context, nextResolve) => {
	if (specifier !== 'vscode' || !context.parentURL) {
		return nextResolve(specifier, context);
	}
	const otherUrl = await lookup(context.parentURL);
	return {
		url: otherUrl,
		shortCircuit: true,
	};
};
