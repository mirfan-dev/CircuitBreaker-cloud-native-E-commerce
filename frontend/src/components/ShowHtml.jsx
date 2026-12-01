
import React from "react";
import parse from "html-react-parser";

const ShowHtml = ({ htmlText }) => {

  const changeHtmlData = () => {
    if (!htmlText) return null;

    return parse(htmlText, {
      replace: (node) => {
        if (node.name === "table") {
          node.attribs = {
            ...node.attribs,
            class: `${node.attribs?.class || ""} w-full border-collapse border border-gray-300 my-4 text-sm text-left`,
          };
        }

        if (node.name === "thead") {
          node.attribs = {
            ...node.attribs,
            class: `${node.attribs?.class || ""} bg-gray-100`,
          };
        }

        if (node.name === "th") {
          node.attribs = {
            ...node.attribs,
            class: `${node.attribs?.class || ""} border border-gray-300 px-4 py-3 font-semibold text-gray-800`,
          };
        }

        if (node.name === "td") {
          node.attribs = {
            ...node.attribs,
            class: `${node.attribs?.class || ""} border border-gray-300 px-4 py-3 text-gray-700`,
          };
        }

        if (node.name === "tr") {
          node.attribs = {
            ...node.attribs,
            class: `${node.attribs?.class || ""} hover:bg-gray-50 transition-colors`,
          };
        }

        return node;
      },
    });
  };

  return (
    <div className="w-full overflow-x-auto rounded-lg">
      {changeHtmlData()}
    </div>
  );
};

export default ShowHtml;
