class MyClass {
  constructor() {
    this.name = 'John';

    this.handleClick = this.handleClick.bind(this);

    document.addEventListener('click', this.handleClick.bind(null));
  }

  handleClick(event) {
    console.log(this.name);
  }
}

const myObject = new MyClass();
