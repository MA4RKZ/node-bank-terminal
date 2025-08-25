const fs = require("fs");
const chalk = require("chalk");
const inquirer = require("inquirer");

operation();

function operation() {
  inquirer
    .prompt([
      {
        type: "list",
        name: "action",
        message: "O que você quer fazer?",
        choices: [
          "Criar uma conta",
          "Consultar saldo",
          "Depositar",
          "Sacar",
          "Transferir Dinheiro",
          "Sair",
        ],
      },
    ])
    .then((answer) => {
      const action = answer.action;

      if (action === "Criar uma conta") {
        createAccount();
      } else if (action === "Consultar saldo") {
        getAccountBalance();
      } else if (action === "Depositar") {
        deposit();
      } else if (action === "Sacar") {
        withDraw();
      } else if (action === "Transferir Dinheiro") {
        transferMoney();
      } else if (action === "Sair") {
        console.log(
          chalk.bgBlueBright.blackBright("Obrigado por usar o BankCC")
        );
        process.exit();
      }
    });
}

function createAccount() {
  console.log(chalk.bgGreen.bold("Obrigado por escolher o nosso banco!!!"));
  console.log(chalk.red.bold("Por favor, responda as perguntas a seguir:"));
  processAccount();
}

function processAccount() {
  inquirer
    .prompt([
      {
        name: "p1",
        message: "Digite um nome para a sua conta!",
      },
      {
        name: "p2",
        message: "Escolha uma senha para sua conta!",
      },
    ])
    .then((answer) => {
      const accountName = answer.p1;
      const code = answer.p2;

      if (!fs.existsSync("accounts")) {
        fs.mkdirSync("accounts");
      }

      if (fs.existsSync(`accounts/${accountName}.json`)) {
        console.log(
          chalk.red.bold(
            "Esse nome já está sendo utilizado por outra conta!!! Escolha outro, por favor!"
          )
        );
        processAccount();
        return;
      }

      let arr = {
        balance: 0,
        pass: code,
      };

      fs.writeFileSync(
        `accounts/${accountName}.json`,
        JSON.stringify(arr),
        (err) => console.log(err)
      );

      console.log(chalk.green.bold("Parabens sua conta foi criada !!!"));
      operation();
    });
}

function deposit() {
  inquirer
    .prompt([
      {
        name: "p1",
        message: "Qual conta você deseja fazer o deposito?",
      },
      {
        name: "p2",
        message: "Digite a senha da sua conta:",
      },
    ])
    .then((answer) => {
      const accountName = answer.p1;
      const code = answer.p2;

      if (!checkName(accountName)) {
        return deposit();
      }

      if (!checkCode(accountName, code)) {
        return deposit();
      }

      inquirer
        .prompt([
          {
            name: "saldo",
            message: "Quanto você deseja depositar?",
          },
        ])
        .then((answer) => {
          const amount = answer.saldo;
          addAmount(accountName, amount);
          operation();
        });
    });
}

function checkName(accountName) {
  if (!fs.existsSync(`accounts/${accountName}.json`)) {
    console.log(
      chalk.red.bold("A conta citada acima não existe !! Tente outro nome")
    );
    return false;
  }
  return true;
}

function addAmount(accountName, amount) {
  const accountData = getAccount(accountName);

  if (!amount) {
    console.log(chalk.red.bold("Aconteceu um erro, digite o valor novamente!"));
    return deposit();
  }

  accountData.balance = parseFloat(amount) + parseFloat(accountData.balance);

  fs.writeFileSync(
    `accounts/${accountName}.json`,
    JSON.stringify(accountData),
    (err) => {
      console.log(err);
    }
  );

  console.log(
    chalk.green.bold(`O valor de R$${amount} foi depositado na sua conta !`)
  );
}

function getAccount(accountName) {
  const accountJSON = fs.readFileSync(`accounts/${accountName}.json`, {
    encoding: "utf-8",
    flag: "r",
  });

  try {
    return JSON.parse(accountJSON);
  } catch (error) {
    console.error("Erro ao analisar o JSON:", error);
  }
}

function getAccountBalance() {
  inquirer
    .prompt([
      {
        name: "p1",
        message: "Qual o nome da sua conta?",
      },
      {
        name: "p2",
        message: "Digite a senha da sua conta:",
      },
    ])
    .then((answer) => {
      const accountName = answer.p1;
      const code = answer.p2;

      if (!checkName(accountName)) {
        return getAccountBalance();
      }

      if (!checkCode(accountName, code)) {
        return getAccountBalance();
      }

      accountData = getAccount(accountName);

      console.log(
        chalk.bgBlue.bold(`O saldo da sua conta é de R$${accountData.balance}`)
      );
      operation();
    });
}

function withDraw() {
  inquirer
    .prompt([
      {
        name: "p1",
        message: "Qual o nome da conta?",
      },
      {
        name: "p2",
        message: "Digite a senha da sua conta",
      },
    ])
    .then((answer) => {
      const accountName = answer.p1;

      if (!checkName(accountName)) {
        return withDraw();
      }

      if (!checkCode(accountName, code)) {
        return withDraw();
      }

      inquirer
        .prompt([
          {
            name: "saque",
            message: "Quanto você deseja sacar?",
          },
        ])
        .then((answer) => {
          const amount = answer.saque;
          removeAmount(accountName, amount);
        });
    });
}

function removeAmount(accountName, amount) {
  const accountData = getAccount(accountName);

  if (!amount) {
    console.log(chalk.red.bold("Aconteceu um erro, digite o valor novamente!"));
    return withDraw();
  }

  if (accountData.balance < amount) {
    console.log(
      chalk.bgRed(`Saque impossivel o valor R$${amount} não está disponivel !`)
    );
    return withDraw();
  }

  accountData.balance = parseFloat(accountData.balance) - parseFloat(amount);

  fs.writeFileSync(
    `accounts/${accountName}.json`,
    JSON.stringify(accountData),
    (err) => console.log(err)
  );

  console.log(
    chalk.bgBlueBright.bold(`O saque de R$${amount} foi realizado !`)
  );

  operation();
}

function checkCode(accountName, code) {
  const accountData = getAccount(accountName);
  if (accountData.pass !== code) {
    console.log(chalk.bgRed.bold("A senha da conta está incorreta!!"));
    return false;
  }
  return true;
}

function transferMoney() {
  inquirer
    .prompt([
      {
        name: "p1",
        message: "Nome da sua conta:",
      },
      {
        name: "p2",
        message: "Digite a sua senha:",
      },
      {
        name: "p3",
        message:
          "Digite o nome da conta que você quer realizar a transferência:",
      },
      {
        name: "p4",
        message: "Quanto você deseja tranferir?",
      },
    ])
    .then((answer) => {
      const accountName = answer.p1;
      const code = answer.p2;
      const accountTrasnf = answer.p3;
      const amount = answer.p4;

      if (!checkName(accountName)) {
        return transferMoney();
      }

      if (!checkCode(accountName, code)) {
        return transferMoney();
      }

      if (!checkName(accountTrasnf)) {
        return transferMoney();
      }

      const accountData = getAccount(accountName);
      const accountTrasnfData = getAccount(accountTrasnf);

      if (!amount) {
        console.log(
          chalk.red.bold("Aconteceu um erro, digite o valor novamente!")
        );
        return withDraw();
      }

      if (accountData.balance < amount) {
        console.log(chalk.bgRed(`O valor R$${amount} não está disponivel !`));
        return transferMoney();
      }

      accountData.balance =
        parseFloat(accountData.balance) - parseFloat(amount);

      accountTrasnfData.balance =
        parseFloat(accountTrasnfData.balance) + parseFloat(amount);

      fs.writeFileSync(
        `accounts/${accountName}.json`,
        JSON.stringify(accountData),
        (err) => console.log(err)
      );

      fs.writeFileSync(
        `accounts/${accountTrasnf}.json`,
        JSON.stringify(accountTrasnfData),
        (err) => console.log(err)
      );

      console.log(
        chalk.bgBlueBright.bold(
          `a transferência  de R$${amount} foi realizada !`
        )
      );

      operation();
    });
}
