(() => {
  const root = document.querySelector('.sweet-creations');
  const dialog = root.querySelector('dialog');
  const large = dialog.querySelector('img');
  for (const button of root.querySelectorAll('.zoom')) {
    button.onclick = () => {
      const image = button.querySelector('img');
      large.src = image.src;
      large.alt = image.alt;
      large.classList.remove('actual');
      dialog.showModal();
      dialog.querySelector('div').scrollTo(0, 0);
    };
  }
  dialog.querySelector('.magnify').onclick = () => large.classList.toggle('actual');
  dialog.onclick = event => {
    if (event.target === dialog || event.target.matches('.close')) dialog.close();
  };

  function choices(container, show) {
    const options = [...container.querySelectorAll('button')];
    options.forEach((button, i) => {
      button.onclick = () => {
        options.forEach(option => option.setAttribute('aria-pressed', option === button));
        show(button);
      };
      button.onkeydown = event => {
        const step = {ArrowLeft: -1, ArrowRight: 1}[event.key];
        if (!step) return;
        event.preventDefault();
        const target = options[(i + step + options.length) % options.length];
        target.focus();
        target.click();
      };
    });
  }
  choices(root.querySelector('.choices'), button => {
    for (const panel of root.querySelectorAll('[id^="pair-"]')) {
      panel.hidden = panel.id !== button.getAttribute('aria-controls');
    }
  });

  // Asterisks denote columns in the actual SQLite primary keys.
  const schema = {
    Ingredients: ['*IngredientID IngredientName IngredientQuantity IngredientPrice IngredientStatus',
      'The inventory update finds each ingredient by IngredientName and subtracts the recipe quantity for every unit ordered.'],
    Recipes: ['*RecipeID MenuItemName IngredientName IngredientQuantity',
      'MenuItemName matches MenuItems.MenuName. IngredientName identifies the stock row. Each cocoa cupcake uses 8 units of cocoa.'],
    MenuItems: ['*MenuID MenuName MenuPrice NumberOfOrders',
      'Choosing a product copies its ID, name and price to the cart. NumberOfOrders tracks outstanding units.'],
    TempDetails: ['*MenuItemID MenuItemName MenuItemQuantity MenuItemPrice',
      'The cart holds one row per product. Saving copies names and quantities to order lines and clears the cart.'],
    OrderDetails: ['*OrderID *MenuItemName MenuItemQuantity',
      'Each saved line pairs an order ID with a product name. The application uses that name to look up the recipe.'],
    Orders: ['*OrderID OrderDate CustomerName CustomerPhone CustomerAddress DeliveryDate OrderStatus',
      'Selecting a saved order retrieves all OrderDetails rows with the same OrderID.'],
    Sales: ['*OrderDate *OrderID TotalCost Discount FinalCost',
      'Unused in the recovered checkout. The code that would write sales totals is commented out.']
  };
  const network = root.querySelector('.network');
  network.innerHTML = Object.keys(schema).map(name => '<button>' + name + '</button>').join('');
  choices(network, button => {
    const [fields, description] = schema[button.textContent];
    const columns = fields.split(' ').map(field => field.startsWith('*')
      ? '<strong>' + field.slice(1) + ' · PK</strong>' : '<span>' + field + '</span>');
    root.querySelector('.fields').innerHTML = '<small>PK = primary key</small><div>' +
      columns.join('') + '</div>' + description;
  });
  network.children[1].click();

  // Both reading modes share one in-memory order. Saving freezes the projection until reset.
  const recipes = [
    ['Flour', 5000, 30, 25], ['Butter', 2500, 15, 25],
    ['Sugar', 3200, 20, 25], ['Cocoa', 60, 8, 12]
  ];
  const products = ['Cocoa cupcakes', 'Fudge brownies'];
  const demos = root.querySelectorAll('.simulation');
  let counts, discount, saved;
  const format = value => value.toLocaleString('en-IN', {maximumFractionDigits: 2});
  function reset() {
    counts = [6, 2];
    discount = 10;
    saved = false;
    render();
  }
  function render() {
    const subtotal = counts[0] * 80 + counts[1] * 100;
    const reduction = subtotal * discount / 100;
    const rows = recipes.map(([name, stock, a, b]) => {
      const required = counts[0] * a + counts[1] * b;
      const balance = stock - required;
      return '<tr><th scope="row">' + name + '</th><td>' + format(stock) + '</td><td>' +
        format(required) + '</td><td>' + (balance < 0 ? '<strong>−' + format(-balance) +
        ' <small>Shortage</small></strong>' : format(balance)) + '</td></tr>';
    });
    for (const demo of demos) {
      demo.querySelectorAll('.step').forEach((step, i) => {
        step.querySelector('b').textContent = counts[i];
        step.firstElementChild.disabled = saved || counts[i] === 0;
        step.lastElementChild.disabled = saved || counts[i] === 99;
      });
      const slider = demo.querySelector('input');
      slider.value = discount;
      slider.disabled = saved;
      slider.setAttribute('aria-valuetext', discount + '%');
      demo.querySelector('.percent').textContent = discount + '%';
      demo.querySelector('.totals').innerHTML = ['Subtotal','Discount','Total'].map((label,i) =>
        '<div>' + label + '<b>₹' + format([subtotal,reduction,subtotal-reduction][i]) + '</b></div>').join('');
      demo.querySelector('tbody').innerHTML = rows.join('');
      demo.querySelector('.balance').textContent = saved ? 'Saved' : 'Projected';
      demo.querySelector('.math').textContent = 'Cocoa needed = ' + counts[0] + ' × 8 + ' + counts[1] +
        ' × 12 = ' + (counts[0]*8 + counts[1]*12);
      demo.querySelector('.save').disabled = saved || !subtotal;
      demo.querySelector('[role=status]').textContent = saved ? 'Order saved in this demo. Reset to try again.' :
        subtotal ? 'Stock changes only when you save.' : 'Add a product to save an order.';
    }
  }
  for (const demo of demos) {
    demo.innerHTML = `
      <small>Interactive demonstration · synthetic data</small>
      <div class="workbench">
        <div>
          ${products.map((name,i) => `<div class="line"><span>${name}<small>₹${i ? 100 : 80} each</small></span>
            <div class="step"><button aria-label="Decrease ${name}">−</button><b></b><button aria-label="Increase ${name}">+</button></div></div>`).join('')}
          <label>Discount <b class="percent"></b><input type="range" min="0" max="100" step="1"></label>
          <div class="totals"></div>
        </div>
        <div>
          <table><thead><tr><th>Ingredient</th><th>Start</th><th>Needed</th><th class="balance"></th></tr></thead><tbody></tbody></table>
          <div class="math"></div>
        </div>
      </div>
      <div class="actions"><button class="save">Save order</button><button class="reset">Reset</button><small role="status"></small></div>`;
    demo.querySelectorAll('.step').forEach((step,i) => {
      step.firstElementChild.onclick = () => { counts[i]--; render(); };
      step.lastElementChild.onclick = () => { counts[i]++; render(); };
    });
    demo.querySelector('input').oninput = e => { discount = e.target.valueAsNumber; render(); };
    demo.querySelector('.save').onclick = () => {
      if (saved || !counts.some(Boolean)) return;
      saved = true;
      render();
    };
    demo.querySelector('.reset').onclick = reset;
  }
  reset();
})();
