
export const diffMoisFromNow = (date)  => {
    let now = new Date().getTime();
    date = new Date(date).getTime();
    let diff = now - date;
    return diff / (30*24*60*60*1000);
}


export const diffSemainesFromNow = (date)  => {
    let now = new Date().getTime();
    date = new Date(date).getTime();
    let diff = now - date;
    return diff / (1000*60*60*24*7);
}


export const diffDaysFromNow = (date)  => {
    let now = new Date().getTime();
    date = new Date(date).getTime();
    let diff = now - date;
    return diff / (1000*60*60*24);
}


export const diffHoursFromNow = (date)  => {
    let now = new Date().getTime();
    date = new Date(date).getTime();
    let diff = now - date;
    return diff / (1000*60*60);
}





export const getStringMonth = (numero)  => {
    if(numero == 0){
        return "janvier";
    }

    if(numero == 1){
        return "février";
    }

    if(numero == 2){
        return "mars";
    }

    if(numero == 3){
        return "avril";
    }

    if(numero == 4){
        return "mai";
    }

    if(numero == 5){
        return "juin";
    }

    if(numero == 6){
        return "juillet";
    }

    if(numero == 7){
        return "août";
    }

    if(numero == 8){
        return "septembre";
    }

    if(numero == 9){
        return "octobre";
    }

    if(numero == 10){
        return "novembre";
    }

    if(numero == 11){
        return "décembre";
    }

    return "";

}


export const getSupportSince = (date)  => {
    let since = new Date(date);

    return since.getDate() + " " + getStringMonth(since.getMonth()) + " " + since.getFullYear(); 
}

export const getCustomJMYDateFormat = (dateInput)  => {
    let date = new Date(dateInput);

    return date.getDate() + " " + getStringMonth(date.getMonth()) + " " + date.getFullYear(); 
}


export const printFullSelectedNiveaux = (selectedNiveaux) => {
    let val = "";
    
    if (selectedNiveaux && selectedNiveaux.length > 0) {
      for (let i = 0; i < selectedNiveaux.length - 1; i++) {
        val = val + selectedNiveaux[i].nom + ", ";
      }
  
      val = val + selectedNiveaux[selectedNiveaux.length - 1].nom;
    }
  
    return val;
};

export const selectTrailingNiveauxObjs = (niveaux) => {
    let selected = [];

    if (niveaux && niveaux.length > 0) {
        for (let i = 0; i < niveaux.length; i++) {
            if (!(niveaux[i].sous_niveaux && niveaux[i].sous_niveaux.length > 0)) {
                selected.push(niveaux[i]);
            }
        }
    }

    return selected;
};




export const getIdsFromObjs = (objs) => {
    return objs.map(o => o.id);
}
  



export const printNiveau = (niveau) => { 
    //console.log(niveau);
    let val = "";
    let flatTreeUpDown = []; 
    let i = 0; 
    while (niveau && niveau.nom) { 
        flatTreeUpDown.push(niveau); 
        niveau = niveau.niveau_parent;
    } 
    flatTreeUpDown = flatTreeUpDown.reverse(); 
    if (flatTreeUpDown.length > 0) { 
        for (i = 0; i < flatTreeUpDown.length - 1; i++) {
            val = val + flatTreeUpDown[i].nom + ", "; 
        }
        val = val + flatTreeUpDown[i].nom;
    }
     
    return val; 
};


export const printNiveaux = (niveaux) => {
    let val = "";
    let i = 0;
    if (niveaux && niveaux.length > 0) {
        for (i = 0; i < niveaux.length - 1; i++) {
            val = val + niveaux[i].nom + ", ";
        }
    }

    val = val + niveaux[i].nom;
    return val;
};
    
    
export const isTab1IncludedInTab2 = (tab1, tab2) => { 
    if (tab1 && tab1.length > 0 && tab2 && tab2.length > 0) {
        for (let i = 0; i < tab1.length; i++) { 
            let found = false;
            if (tab1[i] && tab1[i].id)  {
                for (let j = 0; j < tab2.length; j++) { 
                    if (tab2[j] && (tab2[j].id == tab1[i].id)) { 
                        found = true;
                        break;
                    } 
                } 
                if (!found) {
                    return false; 
                } 
            } 
            else if (tab1[i]) {
                for (let j = 0; j < tab2.length; j++) { 
                    if (tab2[j] && (tab2[j] == tab1[i])) { 
                        found = true;
                        break;
                    } 
                } 
                if (!found) {
                    return false; 
                } 
            }
        }
        return true;
    } 
    return false;
}    





export const fullNameUser = (user) => {
    let fullName = "";
    if(user && user.first_name) {
        fullName = fullName + user.first_name;
    }
    if(user && user.last_name) {
        fullName = fullName + (fullName? " " : "") + user.last_name;
    }
    return fullName;
}

export const estimatedDuration = (date) => {
    date = new Date(date);
    date = date.getTime();
    let now = new Date().getTime();
    let diff = now - date;

    //evaluation en nombre de jours
    let jours = diff/(24*60*60*1000);
    if(jours<1) {
      let heures = diff / (60*60*1000);
      if(heures < 1) {
        let minutes = diff / (60*1000);
        return "Il y a " + minutes.toFixed() + " minutes";
      }else if(heures < 1.5){
        return "Il y a " + heures.toFixed() + " heure";
      }else {
        return "Il y a " + heures.toFixed() + " heures";
      }
    }else if (jours < 1.5) {
      return "Il y a " + jours.toFixed() + " jour";
    }else if ((jours >= 1.5) && (jours < 30)) {
      return "Il y a " + jours.toFixed() + " jours";
    }else if (jours < 365) {
      return "Il y a " + ((jours*12)/365).toFixed() + " mois";
    }else if (jours < 548)  /* 1an et demi */{
      return "Il y a " + (jours/365).toFixed() + " an";
    }else   /* 1an et demi */{
      return "Il y a " + (jours/365).toFixed() + " ans";
    }
}


export const randomIntFromInterval = (min, max) => { // min and max included 
    return Math.floor(Math.random() * (max - min + 1) + min);
}

export const dictionnaire = [];
dictionnaire[0] = 'A';
dictionnaire[1] = 'B';
dictionnaire[2] = 'C';
dictionnaire[3] = 'D';
dictionnaire[4] = 'E';
dictionnaire[5] = 'F';
dictionnaire[6] = 'G';
dictionnaire[7] = 'H';
dictionnaire[8] = 'J';
dictionnaire[9] = 'K';
dictionnaire[10] = 'L';
dictionnaire[11] = 'M';
dictionnaire[12] = 'N';
dictionnaire[13] = 'P';
dictionnaire[14] = 'Q';
dictionnaire[15] = 'R';
dictionnaire[16] = 'S';
dictionnaire[17] = 'T';
dictionnaire[18] = 'U';
dictionnaire[19] = 'V';
dictionnaire[20] = 'W';
dictionnaire[21] = 'X';
dictionnaire[22] = 'Y';
dictionnaire[23] = 'Z';

export const generateCode = (nombreDeCaracteres) => {
    let lettre, chiffre, code = '', lettreOuChiffre;
    for(let i=1; i<=nombreDeCaracteres; i++){
        lettreOuChiffre = randomIntFromInterval(1,2);
        if(lettreOuChiffre == 1) {
            lettre = randomIntFromInterval(0, 23);
            code = code + dictionnaire[lettre];
        }else{
            chiffre = randomIntFromInterval(1, 9);
            code = code + chiffre;
        }
    }
    return code;
}


export const getUserPays = (pays, indicatif) => {
    let userPays = null;
    for (let i=0; i<pays.length; i++){
      if(pays[i].indicatif == indicatif){
        userPays = pays[i];
      }
    }
     
    return userPays;
}


export const phoneNumberAvailable = (data, indicatif) => {
    if (data && (data.length > 0) && indicatif && indicatif.trim() && (indicatif.trim()[0] == "+".trim())) {
        let obj = data.find((d) => d && d.indicatif && d.indicatif.trim() && (d.indicatif.trim()[0] == "+".trim()));

        if (obj && obj.tels && (obj.tels.length > 0)) {
            return obj.tels[randomIntFromInterval(0, obj.tels.length - 1)];
        }
    }
    return null;
}

export const evaluatePage = ({count = 0, searchPosition = 1, pageSize = 0}) => {
      if ((pageSize > 0) && (count > 0) && (searchPosition > 1)) {
        if (searchPosition > count) {
          if ((count % pageSize) == 0) {
            return parseInt(count / pageSize);
          } else {
            return parseInt(count / pageSize) + 1;
          }
        } else {
          if ((searchPosition % pageSize) == 0) {
            return parseInt(searchPosition / pageSize);
          } else {
            return parseInt(searchPosition / pageSize) + 1;
          }
        }
      }
      return 1;
}





export const getLabelName = (labels, key) => {
    for (let cle in labels) {
        //console.log(labels[cle]);
      if(labels[cle].key == key){
        return labels[cle].name;
      }
    }

    return "";
};
  


export const deleteAttributeDeeplyFromObject = (obj, attributeToDelete, attributeRecursive) => {
    if (obj.hasOwnProperty(attributeToDelete)) {
      delete obj[attributeToDelete];
    }
  
    if (obj.hasOwnProperty(attributeRecursive)) {
      if (Array.isArray(obj[attributeRecursive])) {
        for (const child of obj[attributeRecursive]) {
            deleteAttributeDeeplyFromObject(child, attributeToDelete, attributeRecursive);
        }
      }else if(obj[attributeRecursive]){
        deleteAttributeDeeplyFromObject(obj[attributeRecursive], attributeToDelete, attributeRecursive);
      }
    }

    return obj;
  };


  export const deleteListOfAttributeDeeplyFromObject = (obj, listOfAttributeToDelete, attributeRecursive) => {
    if (listOfAttributeToDelete && listOfAttributeToDelete.length > 0) {
      for (const attributeToDelete of listOfAttributeToDelete) {
        if (obj.hasOwnProperty(attributeToDelete)) {
            delete obj[attributeToDelete];
        }
      }

      if (obj.hasOwnProperty(attributeRecursive)) {
        if (Array.isArray(obj[attributeRecursive])) {
          for (const child of obj[attributeRecursive]) {
              deleteListOfAttributeDeeplyFromObject(child, listOfAttributeToDelete, attributeRecursive);
          }
        }else if(obj[attributeRecursive]){
          deleteListOfAttributeDeeplyFromObject(obj[attributeRecursive], listOfAttributeToDelete, attributeRecursive);
        }
      }

    }

    return obj;
  };






export const chooseRandomlyFromTextList = (list) => {
    if (list && list.length > 0) {
      return list[randomIntFromInterval(0, list.length -1)];
    } else {
      return "";
    }
}