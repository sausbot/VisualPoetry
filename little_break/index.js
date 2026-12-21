let snowflakes = []; // array to hold snowflake objects

// The poem was designed on a 600x600 canvas. It now fills the window, and
// the words are placed and sized relative to that original layout.
function poemScale() {
    return height / 600;
}

function setup() {
    createCanvas(windowWidth, windowHeight);
    fill(240);
    noStroke();
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
}

function draw() {
    background('black');
    let t = frameCount / 60; // update time

    // Align the text to the right and draw the words as a staircase
    // around the centre of the screen
    textAlign(RIGHT);
    textSize(12 * poemScale());
    drawWords();

    // create a random number of snowflakes each frame
    // (more on wider screens, so the snow is just as thick)
    for (let i = 0; i < random(5) * (width / 600); i++) {
        snowflakes.push(new snowflake()); // append snowflake object
    }

    // loop through snowflakes with a for..of loop
    for (let flake of snowflakes) {
        flake.update(t); // update snowflake position
        flake.display(); // draw snowflake
    }
}

// snowflake class
function snowflake() {
    // initialize coordinates
    this.posX = 0;
    this.posY = random(-50, 0);
    this.initialangle = random(0, 2 * PI);
    this.size = random(2, 5);

    // radius of snowflake spiral
    // chosen so the snowflakes are uniformly spread out in area
    this.radius = sqrt(random(pow(width / 2, 2)));

    this.update = function (time) {
        // x position follows a circle
        let w = 0.6; // angular speed
        let angle = w * time + this.initialangle;
        this.posX = width / 2 + this.radius * sin(angle);

        // different size snowflakes fall at slightly different y speeds
        // (scaled so they cross a tall screen as fast as the original canvas)
        this.posY += pow(this.size, 0.5) * poemScale();

        // delete snowflake if past end of screen
        if (this.posY > height) {
            let index = snowflakes.indexOf(this);
            snowflakes.splice(index, 1);
        }
    };

    this.display = function () {
        ellipse(this.posX, this.posY, this.size);
    };
}


function drawWords() {
    // Positions from the original 600x600 layout, mapped onto the centre
    // of the full-window canvas
    const s = poemScale();
    const words = [
        ['sometimes', 0.25, 200],
        ['we', 0.3, 230],
        ['all', 0.35, 260],
        ['need', 0.4, 290],
        ['a', 0.45, 320],
        ['little', 0.5, 350],
        ['break', 0.55, 380],
    ];
    fill(255);
    for (const [word, across, down] of words) {
        text(word, width / 2 + (across - 0.5) * 600 * s, height / 2 + (down - 300) * s);
    }
}
