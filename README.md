# dart-scorer

A darts scoring web app that watches your dartboard through a phone or webcam camera and scores each dart automatically. You can also tap a drawn dartboard to score.

Games: X01 (301/501/701, double in/out, checkout hints), Cricket, Around the Clock, Shanghai, Count-Up and Bob's 27, for up to six players.

It is one file, `index.html`, with no build step. The camera needs the page to be served over https (GitHub Pages works) or opened as a local file.

## Using the camera

1. Fix your phone or webcam 1–1.5 m from the board, below or beside it, with the whole board in view.
2. Open the **Camera** tab, tap **Start camera**, then **Calibrate**: tap the outer edge of the double ring at the middle of 20, 6, 3 and 11, and drag the dots until the drawn rings sit on the wires.
3. Throw. Each dart is scored once the board is still. Pull your darts after three and the next player comes up.
4. Wrong score? Press **Undo** and tap where the dart really is. Missed the board? Press **Miss**.

Use **Sensitivity** and **Show detection** to tune detection for your lighting.
