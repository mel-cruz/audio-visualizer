
const file = document.getElementById("file"); // file uploader
const audio = document.getElementById("audio"); // you play audio through this
const canvas = document.getElementById("canvas"); // the tag we draw our visualizer to
const ctx = canvas.getContext("2d"); // allows us to draw to the canvas

file.onchange = () => { // makes the function run whenever you upload a file
    if (!file.files.length) return; // only run if a file was selected

    audio.src = URL.createObjectURL(file.files[0]); // turn your audio into usable data for your script
};

let audioCtx; // lets us interact with the browser's audio
let analyzer; // the audio analyzer!
let data; // frequency data

audio.onplay = () => { // upon playing the song
    if (!audioCtx) { // make sure everything is only initialized once
        audioCtx = new AudioContext(); // if the browser-audio connection doesn't exist, create it!

        const source = audioCtx.createMediaElementSource(audio); // audio source
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer); // connect analyzer to the audio 
        analyzer.connect(audioCtx.destination); // send to your speakers

        analyzer.fftSize = 256; // scary fast fourier transform, the math that lets this happen
        analyzer.smoothingTimeConstant = 0.85;

        data = new Uint8Array(analyzer.frequencyBinCount); // array of frequencies!

        draw();
    }

    audioCtx.resume();
};

function draw() {
    analyzer.getByteFrequencyData(data);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const barWidth = canvas.width / data.length;
    const centerY = canvas.height / 2;

    for (let i = 0; i < data.length; i++) {
        const amplitude = data[i];

        // Bar height based on amplitude
        const barHeight = (amplitude / 250) * (canvas.height / 2);

        // Colour changes depending on amplitude + time
        const hue = (amplitude / 255) * 360 + performance.now() * 0.02;
        ctx.fillStyle = `hsl(${hue}, 60%, 70%)`;
        ctx.shadowBlur = 15;
        ctx.shadowColor = `hsl(${hue}, 80%, 75%)`;

        // Draw mirrored bars
        ctx.fillRect(
            i * barWidth,
            centerY - barHeight,
            barWidth - 1,
            barHeight
        );

        ctx.fillRect(
            i * barWidth,
            centerY,
            barWidth - 1,
            barHeight
        );
    }

    requestAnimationFrame(draw);
}