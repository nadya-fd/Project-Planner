class ProjectList {
  projects = [];

  constructor(type) {
    this.type = type;
    const prjList = document.querySelectorAll(`#${type}-projects li`);
    this.projectListElement = document.querySelector(`#${type}-projects ul`);

    for (const prjNode of prjList) {
      this.projects.push(new ProjectItem(prjNode.id, this.switchList));
    }
    console.log(this.projects);
  }

  passOtherProjectList(otherPrjList) {
    console.log('otherPrjList:');
    console.log(otherPrjList);

    this.otherProjectList = otherPrjList;
    this.otherProjectType = otherPrjList.type;
    this.otherProjectListElement = document.querySelector(
      `#${otherPrjList.type}-projects ul`,
    );
  }

  switchList = (projectId) => {
    this.addProject(projectId);
    this.removeProject(projectId);
    this.otherProjectListElement.appendChild(
      document.getElementById(projectId),
    );
  };

  removeProject(projectId) {
    this.projects = this.projects.filter((item) => item.id !== projectId);
  }

  addProject(projectId) {
    const addItem = this.projects.filter((item) => item.id === projectId);
    this.otherProjectList.projects.push(addItem[0]);
  }

  render() {}
}

class ProjectItem {
  id;
  constructor(prjId, switchBtnFunctionHandler) {
    this.id = prjId;
    this.switchBtnFunction = switchBtnFunctionHandler;
    this.connectMoreInfoButton();
    this.connectSwitchButton();
  }

  connectSwitchButton() {
    const projectItemElement = document.getElementById(this.id);
    const switchBtn = projectItemElement.querySelector('button:last-of-type');
    // switchBtn.addEventListener('click', () => {
    //   this.switchBtnFunction(this.id);
    // });
    switchBtn.addEventListener(
      'click',
      this.switchBtnFunction.bind(null, this.id),
    );
  }

  connectMoreInfoButton() {}
}

class App {
  static init() {
    const projectFinishedList = new ProjectList('finished');
    const projectActiveList = new ProjectList('active');
    projectFinishedList.passOtherProjectList(projectActiveList);
    projectActiveList.passOtherProjectList(projectFinishedList);
  }
}

App.init();
