import hh from "hyperscript-helpers";
import { h, diff, patch } from "virtual-dom";
import createElement from "virtual-dom/create-element";

const { div, button, input, table, thead, tbody, tr, th, td } = hh(h);

const MSGS = {
  MEAL: "MEAL",
  CALORIES: "CALORIES",
  SAVE: "SAVE",
  CANCLE: "CANCLE",
  DELETE: "DELETE"
};

function view(dispatch, model) {
  const btnStyleG = "bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded w-30";
  const btnStyleR = "bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded w-30";

  const totalCalories = model.menus.reduce((sum, menu) => sum + Number(menu.calories), 0);

  return div({ className: "flex flex-col gap-4 p-4"}, [
    div({ className: "flex gap-2"}, [
      input({
        type: "text",
        placeholder: "Enter Meal name...",
        value: model.meal,
        oninput: (e) => dispatch({ type: MSGS.MEAL, value: e.target.value}),
        className: "border p-2",
      }),
      input({
        type: "number",
        placeholder: "Enter calories number...",
        value: model.calories,
        oninput: (e) => dispatch({ type: MSGS.CALORIES, value: e.target.value }),
        className: "border p-2",
      }),
    ]),
    div({ className: "flex gap-4" }, [
      button({ className: btnStyleG, onclick: () => dispatch({type: MSGS.SAVE}) }, "Save"),
      button({ className: btnStyleR, onclick: () => dispatch({type: MSGS.CANCLE}) }, "Cancle"),
    ]),

    div({ className: "flex flex-col gap-4 items-center max-w-auto"}, [
      table({ className: "table-auto border-collapse border border-gray-400"}, [
        thead([
          tr([
            th({ className: "border px-4 py-2 w-auto min-w-30" }, "Meal"),
            th({ className: "border px-4 py-2 w-auto min-w-30" }, "Calories"),
            th({ className: "border px-4 py-2 w-auto min-w-30"}, ""),
          ]),
        ]),
        tbody([
          ...model.menus.map((menu, index) => 
            tr({ key: index }, [
              td({ className: "border px-4 py-2 max-w-auto min-w-30"}, menu.meal),
              td({ className: "border px-4 py-2 max-w-auto min-w-30"}, menu.calories),
              td({ className: "border px-4 py-2 max-w-auto min-w-30"}, [
                button({ className: btnStyleR, onclick: () => dispatch({type: MSGS.DELETE, index }) }, "Delete"),
              ]),

            ])
          ),
        ]),
        tr({ classname: "font-bold" }, [
          td({ className: "border px-4 py-2 max-w-auto min-w-30"}, "Total"),
          td({ className: "border px-4 py-2 max-w-auto min-w-30"}, totalCalories),
          td({ className: "border px-4 py-2 max-w-auto min-w-30"}, ""),
        ]),
      ]),
    ]),
  ]);
}

function update(msg, model) {
  switch (msg.type) {
    case MSGS.MEAL:
      return {...model, meal: msg.value};
    case MSGS.CALORIES:
      return {...model, calories: msg.value};
    case MSGS.SAVE:
      if (!model.meal || !model.calories) { return model; }
        return { ...model, menus: [ ...model.menus, {meal: model.meal, calories: model.calories },],
        meal: "",
        calories: "",
        };
    case MSGS.CANCLE:
      return { ...model, meal:"", calories:"" };

    case MSGS.DELETE:
      return { ...model, menus: model.menus.filter((_, i) => i !==msg.index),};
    default:
      return { ...model };
  }
}

// impure code below (not avoidable but controllable)
function app(initModel, update, view, node) {
  let model = initModel;
  let currentView = view(dispatch, model);
  let rootNode = createElement(currentView);
  node.appendChild(rootNode);
  function dispatch(msg) {
    model = update(msg, model);
    const updatedView = view(dispatch, model);
    const patches = diff(currentView, updatedView);
    rootNode = patch(rootNode, patches);
    currentView = updatedView;
  }
}

const initModel = {
  meal: "",
  calories: 0,
  menus: [],
};

const rootNode = document.getElementById("app");
app(initModel, update, view, rootNode);
