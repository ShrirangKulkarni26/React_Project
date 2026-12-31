// Recognises what is in a photo, in the customer's browser, with the MobileNet model
// (TensorFlow.js). The photo never leaves their device and no API key is needed.
//
//   const predictions = await classifyImage(file);
//   // [{className: "running shoe", probability: 0.82}, ...]  best guess first
//
// The model (a few MB) is downloaded the first time only, when someone uses photo search,
// so the rest of the site stays fast. The browser caches it after that.

let modelPromise = null;

function loadModel() {
    if (!modelPromise) {
        modelPromise = (async () => {
            // Imported here, not at the top, so Vite puts TensorFlow in its own chunk
            // that is only downloaded when photo search is used.
            const [tf, mobilenet] = await Promise.all([
                import("@tensorflow/tfjs"),
                import("@tensorflow-models/mobilenet"),
            ]);
            await tf.ready();                              // picks the fastest backend (WebGL, else CPU)
            return mobilenet.load({version: 2, alpha: 1.0});
        })().catch((err) => {
            modelPromise = null;                           // let the next attempt try again
            throw new Error("Couldn't load photo search. Check your connection and try again.", {cause: err});
        });
    }
    return modelPromise;
}

// Turns the chosen file into an <img> the model can read.
function fileToImage(file) {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => resolve({img, url});
        img.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error("That file isn't an image we can read. Try a JPG or PNG photo."));
        };
        img.src = url;
    });
}

// Returns the model's top 5 guesses for the photo, best first.
export async function classifyImage(file) {
    if (!file?.type?.startsWith("image/")) {
        throw new Error("Please choose a photo (JPG, PNG or similar).");
    }
    const [model, {img, url}] = await Promise.all([loadModel(), fileToImage(file)]);
    try {
        return await model.classify(img, 5);
    } finally {
        URL.revokeObjectURL(url);
    }
}
