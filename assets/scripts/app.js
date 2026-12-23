class DomHelper {
  static moveElement(prjId, updatedElementSelector) {
    const movingElement = document.getElementById(prjId);
    document.querySelector(updatedElementSelector).append(movingElement);
  }

  static clearBtn(project) {
    const projectItemElement = document.getElementById(project.id);
    const switchBtn = projectItemElement.querySelector('button:last-of-type');

    const newProjectBtn = switchBtn.cloneNode(true);
    switchBtn.replaceWith(newProjectBtn);

    return newProjectBtn;
  }
}

class Component {
  constructor(hostElementId, positionBefore = false) {
    if (hostElementId) {
      this.hostElement = document.getElementById(hostElementId);
    } else {
      this.hostElement = document.body;
    }
    this.positionBefore = positionBefore;
  }

  detach() {
    this.element.remove();
  }

  attach() {
    console.log('Host Element:', this.hostElement);
    this.hostElement.insertAdjacentElement(
      this.positionBefore ? 'afterbegin' : 'beforeend',
      this.element,
    );
  }
}

class Tooltip extends Component {
  constructor(closeTooltipFunction, hostElementId, hostElementText) {
    super(hostElementId);
    this.text = hostElementText;
    this.closeTooltipFunction = closeTooltipFunction;
    this.create();
  }

  closeTooltip = () => {
    this.detach();
    this.closeTooltipFunction();
  };

  create() {
    const tooltipElement = document.createElement('div');
    tooltipElement.className = 'card';

    const tooltipTemplate = document.getElementById('tooltipTemplate');
    const tooltiipTemplateClone = document.importNode(
      tooltipTemplate.content,
      true,
    ); //or =tooltipTemplate.content.cloneNode(true);
    tooltiipTemplateClone.querySelector('p').textContent = this.text;
    tooltipElement.appendChild(tooltiipTemplateClone);
    tooltipElement.addEventListener('click', this.closeTooltip);

    this.element = tooltipElement;
  }
}

class ProjectItem {
  hasActiveTooltip = false;

  constructor(prjId, switchBtnFunctionHandler, type) {
    this.id = prjId;
    this.type = type;
    this.setSwitchBtnFunction(switchBtnFunctionHandler);
    this.connectSwitchButton();
    this.connectMoreInfoButton();
    this.connectDraggingObj();
  }

  showMoreInfoHandler() {
    if (this.hasActiveTooltip) {
      return;
    }

    this.hasActiveTooltip = true;
    this.hostElement = document.getElementById(this.id);
    const moreInfoText = this.hostElement.getAttribute('data-extra-info');

    const tooltip = new Tooltip(
      () => {
        this.hasActiveTooltip = false;
      },
      this.id,
      moreInfoText,
    );
    tooltip.attach();
  }

  connectDraggingObj() {
    document.getElementById(this.id).addEventListener('dragstart', (event) => {
      event.dataTransfer.setData('text/plain', this.id);
      event.dataTransfer.effectAllowed = 'move';
    });
  }

  connectMoreInfoButton() {
    const projectElement = document.getElementById(this.id);
    const moreInfoBtn = projectElement.querySelector('button:first-of-type');
    moreInfoBtn.addEventListener('click', this.showMoreInfoHandler.bind(this));
  }

  connectSwitchButton() {
    const switchBtn = DomHelper.clearBtn(this);
    switchBtn.addEventListener(
      'click',
      this.switchBtnFunction.bind(null, this.id),
    );
    switchBtn.textContent = this.type === 'active' ? 'Finish' : 'Activate';
  }

  update(switchBtnFunctionHandler, type) {
    this.type = type;
    this.setSwitchBtnFunction(switchBtnFunctionHandler);
    this.connectSwitchButton();
  }

  setSwitchBtnFunction(switchBtnFunctionHandler) {
    this.switchBtnFunction = switchBtnFunctionHandler;
  }
}

class ProjectList {
  projects = [];

  constructor(type) {
    this.type = type;
    const prjList = document.querySelectorAll(`#${type}-projects li`);

    for (const prjNode of prjList) {
      this.projects.push(
        new ProjectItem(prjNode.id, this.switchList.bind(this), this.type),
      );
    }

    this.setDraggingZone();
  }

  setSwitchListHandler(switchListFunction) {
    this.switchListFunction = switchListFunction;
  }

  addProject(project) {
    this.projects.push(project);
    DomHelper.moveElement(project.id, `#${this.type}-projects ul`);
    project.update(this.switchList.bind(this), this.type);
  }

  switchList(projectId) {
    this.switchListFunction(
      this.projects.find((item) => item.id === projectId),
    );
    this.projects = this.projects.filter((item) => item.id !== projectId);
  }

  setDraggingZone() {
    const prjList = document.querySelector(`#${this.type}-projects ul`);
    // console.log(prjList);

    prjList.addEventListener('dragenter', (event) => {
      event.target.closest('ul').parentElement.classList.add('droppingZone');
    });

    prjList.addEventListener('dragleave', (event) => {
      if (!prjList.contains(event.relatedTarget)) {
        prjList.parentElement.classList.remove('droppingZone');
      }
    });

    prjList.addEventListener('dragover', (event) => {
      event.preventDefault();
    });

    prjList.addEventListener('drop', (event) => {
      event.preventDefault();
      const dropElId = event.dataTransfer.getData('text/plain');
      const button = document
        .getElementById(dropElId)
        .querySelector('button:last-of-type');
      button.click();
      prjList.parentElement.classList.remove('droppingZone');
    });
  }
}

class App {
  static init() {
    const projectFinishedList = new ProjectList('finished');
    const projectActiveList = new ProjectList('active');
    projectFinishedList.setSwitchListHandler(
      projectActiveList.addProject.bind(projectActiveList),
    );
    projectActiveList.setSwitchListHandler(
      projectFinishedList.addProject.bind(projectFinishedList),
    );
    document
      .getElementById('analytics')
      .addEventListener('click', this.startAnalytics);
  }

  static startAnalytics() {
    const analScript = document.createElement('script');
    analScript.src = './assets/scripts/analytics.js';
    analScript.defer = true;
    document.head.appendChild(analScript);
  }
}

App.init();
