// Get canvas & WebGL context
const canvas = document.getElementById('canvas');
const gl = canvas.getContext('webgl');

if (!gl) {
    console.log("WebGL not supported");
} else {
    console.log("WebGL is available");
}
gl.enable(gl.DEPTH_TEST);       // Enable depth testing
gl.depthFunc(gl.LEQUAL);        // Near things obscure far things

// diamond shape (3D vertices)
const diamondVertices = [
    // Top pyramid (4 triangles)
    0.0,  1.0,  0.0,    // top vertex
   -0.5,  0.0,  0.5,    // front-left
    0.5,  0.0,  0.5,    // front-right
    
    0.0,  1.0,  0.0,    // top vertex
    0.5,  0.0,  0.5,    // front-right
    0.5,  0.0, -0.5,    // back-right
    
    0.0,  1.0,  0.0,    // top vertex
    0.5,  0.0, -0.5,    // back-right
   -0.5,  0.0, -0.5,    // back-left
    
    0.0,  1.0,  0.0,    // top vertex
   -0.5,  0.0, -0.5,    // back-left
   -0.5,  0.0,  0.5,    // front-left
    
    // Bottom pyramid (4 triangles)
    0.0, -1.0,  0.0,    // bottom vertex
    0.5,  0.0,  0.5,    // front-right
   -0.5,  0.0,  0.5,    // front-left
    
    0.0, -1.0,  0.0,    // bottom vertex
    0.5,  0.0, -0.5,    // back-right
    0.5,  0.0,  0.5,    // front-right
    
    0.0, -1.0,  0.0,    // bottom vertex
   -0.5,  0.0, -0.5,    // back-left
    0.5,  0.0, -0.5,    // back-right
    
    0.0, -1.0,  0.0,    // bottom vertex
   -0.5,  0.0,  0.5,    // front-left
   -0.5,  0.0, -0.5     // back-left
];

// diamond (RGB)
const diamondColors = [
    // Top pyramid colors
    1.0, 0.0, 0.0,
    0.0, .6, 0.0,
    0.0, 0.0, 1.0,
    
    1.0, 0.0, 0.0,
    0.0, 0.0, 1.0,
    1.0, 1.0, 0.0,
    
    1.0, 0.4, 0.2,
    .8, 1.0, 0.0,
    0.0, 1.0, 1.0,
    
    1.0, 0.0, 0.4,
    0.3, 1.0, 1.0,
    0.0, 1.0, 0.0,
    
    // Bottom pyramid colors
    0.5, 0.0, 0.5,
    0.0, 0.0, 1.0,
    0.0, 1.0, 0.0,
    
    0.5, 0.4, 0.5,
    1.0, 1.0, 0.0,
    0.2, 0.0, 1.0,
    
    0.5, 0.0, 0.5,
    0.0, 1.0, 1.0,
    1.0, 1.0, 0.0,
    
    0.5, 0.5, 0.7,
    0.0, 1.0, 0.3,
    0.4, 1.0, 1.0
];


// Compile a shader
const compileShader = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error('Shader error:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
    }
    return shader;
};

// Vertex Shader
const vertexShader = compileShader(gl.VERTEX_SHADER, `
    precision mediump float;
    attribute vec3 position;
    attribute vec3 color;
    uniform mat4 modelMatrix;
    varying vec3 vColor;

    void main() {
        vColor = color;
        gl_Position = modelMatrix * vec4(position, 1.0);
    }
`);

// Fragment Shader
const fragmentShader = compileShader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    varying vec3 vColor;
    void main() {
        gl_FragColor = vec4(vColor, 1.0);
    }
`);

// Link shaders into a program
const program = gl.createProgram();
gl.attachShader(program, vertexShader);
gl.attachShader(program, fragmentShader);
gl.linkProgram(program);

if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Program linking error:', gl.getProgramInfoLog(program));
}

// Function to create buffer
const makeBuffer = (data) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    return buffer;
};

// Create buffers for positions & colors
const positionBuffer = makeBuffer(diamondVertices);
const colorBuffer = makeBuffer(diamondColors);

// Use program
gl.useProgram(program);

// Get locations for attributes
const positionLocation = gl.getAttribLocation(program, 'position');
const colorLocation = gl.getAttribLocation(program, 'color');
const modelMatrixLocation = gl.getUniformLocation(program, 'modelMatrix');

// Function to draw
const draw = () => {
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.vertexAttribPointer(positionLocation, 3, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(positionLocation);

    gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
    gl.vertexAttribPointer(colorLocation, 3, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(colorLocation);

    gl.drawArrays(gl.TRIANGLES, 0, 24);
};

// Rotation logic
let angle = 0;
const tiltX = Math.PI/48;
const cosX = Math.cos(tiltX);
const sinX = Math.sin(tiltX);
const update = () => {
    angle += 0.01; // Rotation speed
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    

    const rotationMatrix = new Float32Array([
        cosA, -sinX * sinA, -cosX * sinA, 0,
        sinX, cosX, 0, 0,
        sinA, sinX * cosA, cosX * cosA, 0,
        0, 0, 0, 1
    ]);

    gl.uniformMatrix4fv(modelMatrixLocation, false, rotationMatrix);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    draw();
    requestAnimationFrame(update);
};

update();

gl.clearColor(0, 0, 0, 1);
gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

