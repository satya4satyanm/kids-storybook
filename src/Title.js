import React, { useState } from "react";

const fonts = [
  "Alfa Slab One, serif",
  "Anton, sans-serif",
  "Bangers, system-ui",
  "Bevan, serif",
  "Bree Serif, serif",
  "Calistoga, serif",
  "Caprasimo, serif",
  "Carter One, system-ui",
  "Changa One, sans-serif",
  "Chango, sans-serif",
  "Chewy, system-ui",
  "Concert One, sans-serif",
  "Days One, sans-serif",
  "Francois One, sans-serif",
  "League Gothic, sans-serif",
  "Lilita One, sans-serif",
  "Londrina Solid, sans-serif",
  "Luckiest Guy, cursive",
  "Passion One, sans-serif",
  "Patua One, serif",
  "Paytone One, sans-serif",
  "Permanent Marker, cursive",
  "Racing Sans One, sans-serif",
  "Rammetto One, sans-serif",
  "Righteous, sans-serif",
  "Rowdies, sans-serif",
  "Russo One, sans-serif",
  "Squada One, sans-serif",
  "Titan One, sans-serif",
  "Ultra, serif",
];

const darkColors = [
  "#094782",
  "#074650",
  "#12239E",
  "#002050",
  "#234990",
  "#004753",
  "#A80000",
  "#6B007B",
  "#5F6B6D",
  "#E044A7",
  "#004B50",
  "#326633",
  "#0078ED",
  "#D82C20",
  "#D83B01",
  "#7D0033",
  "#536F18",
  "#A43B76",
  "#D64550",
  "#F64F5C",
  "#5C0001",
];

const getRandomItem = (arr) => {
  return arr[Math.floor(Math.random() * arr.length)];
};


const Title = ({ text }) => {
  const [font, setFont] = useState(getRandomItem(fonts));
  const [color, setColor] = useState(getRandomItem(darkColors));

  const randomizeStyle = () => {
    setFont(getRandomItem(fonts));
    setColor(getRandomItem(darkColors));
  };

  const titleStyle = {
    fontFamily: font,
    fontSize: "2rem",
    textAlign: "center",
    margin: "20px 0",
    color: color,
    cursor: "pointer",
    transition: "all 0.2s",
  };

  return (
    <span style={titleStyle} onClick={randomizeStyle} title="Click to randomize style">
      {text}
    </span>
  );
};

export default Title;
