console.log("a")
    function openNav() {
      document.getElementById("mySidenav").style.width = "100%";
    }

    function closeNav() {
      document.getElementById("mySidenav").style.width = "0";
    }

    function signOut(){
      //Check tasks that have already been done
      var clientID = getCookie('clientID')
      if(clientID){
        location.href = "https://mmbb.ltdk.helsinki.fi:9111/oauth2/logout/?client_id=" + clientID
      } else {
        location.href = "https://mmbb.ltdk.helsinki.fi:9111/oauth2/logout/"
      }
    }

    var queryStringIndex = window.location.search;
    var urlParamsIndex = new URLSearchParams(queryStringIndex);
     
    //Identity and study are read first: the progress cookies below are keyed to
    //them. They used to be read further down, so `var` hoisting left them
    //undefined at this point.
    var lang = urlParamsIndex.get('lang')
    var uniqueID = urlParamsIndex.get('uniqueID')
    var userID = urlParamsIndex.get('user')

    if(lang == undefined){
      var lang = 'eng'
    }

    //Rendering only sub-batteries from study
    var studyID = urlParamsIndex.get('studyID')
    if(studyID == undefined){
      var studyID = "main"
    }
    var version = studyIDtasks[studyID]["version"]

    //Check tasks that have already been done.
    //Each battery appends its own flag to the redirect it ends with, e.g.
    //  chooseBattery.html?user=...&studyID=m0&Rhythm=done
    //The flag names do not all match the tile names, so they are mapped here.
    //emotionAdaptive.html sends "Emotion" + part (One/Two). emotion.html, the
    //older non-adaptive task used by the emotion/emotionOld/mahku studies,
    //sends "Emotion", which nothing read, so its tile never turned green.
    var allTasksNames = ["Movement", "Emotion", "EmotionAdaptive", "EmotionAdaptive2", "MBEMA", "Singing", "SharedMeasures", "Rhythm"]
    var doneParamFor = {
      "Movement": "Movement",
      "Emotion": "Emotion",
      "EmotionAdaptive": "EmotionOne",
      "EmotionAdaptive2": "EmotionTwo",
      "MBEMA": "MBEMA",
      "Singing": "Singing",
      "SharedMeasures": "SharedMeasures",
      "Rhythm": "Rhythm"
    }

    //Progress is kept per participant and per study. The cookie used to be
    //named just "Rhythm", so the next person on a shared device saw the
    //previous one's green tiles, and a returning participant saw tasks they
    //had only done in another study. Caveat: studies that run several waves
    //under one studyID (alicia T1/T2/T3) still share a key, so a returning
    //child sees the earlier wave as done.
    var PROGRESS_COOKIE_DAYS = 3650
    function progressKey(task){
      return "done_" + studyID + "_" + (userID || "anon") + "_" + task
    }

    var doneLabel = {"eng": "Completed", "fi": "Valmis"}
    function doneText(){
      return doneLabel[lang] || doneLabel["eng"]
    }

    allTasksNames.forEach(function(task){
      if(urlParamsIndex.get(doneParamFor[task]) != "done"){ return }
      console.log("Done " + task + ". Storing cookie..")
      //setCookie writes path=/ and SameSite=Lax. The inline write this
      //replaces had neither, and its expiry worked out to 10 days rather than
      //the ~27 years intended (86400*10000 is milliseconds here, not seconds).
      setCookie(progressKey(task), "done", PROGRESS_COOKIE_DAYS)
    })

    allTasksNames.forEach(function(task){
      if(getCookie(progressKey(task)) != "done"){ return }
      var tile = document.getElementById("task" + task)
      if(tile == null){ return }
      //Colour on its own is lost on colour-blind participants and on screen
      //readers, so the tile also gets a tick and a label.
      tile.classList.add("taskDone")
      tile.setAttribute("aria-label", doneText())
      var mark = document.createElement("div")
      mark.className = "taskDoneMark"
      mark.textContent = "\u2713 " + doneText()
      tile.insertBefore(mark, tile.firstChild)
    })

    //Set cookie for client
    var clientID = getCookie("clientID") 
    if(clientID == ''){
      var clientID = urlParamsIndex.get('clientID');
      setCookie("clientID", clientID, 100)
      console.log("setting cookie")
    }

    function changeLangURL(lang, studyID){
      redir =  window.location.origin;
      var urlRedirect = redir + "/chooseBattery.html?lang=" + lang + "&studyID=" + studyID + '&user=' + userID + '&uniqueID=' + uniqueID; 
      location.href = urlRedirect
    }

    var studyIDtasksRender = studyIDtasks[studyID]['timeline']

    for(a in studyIDtasksRender){
      document.getElementById("task" + studyIDtasksRender[a]).style.display = "block"
    }

    document.getElementById("movementTaskIcon").innerHTML = taskIcons['movement'][lang]
    document.getElementById("singingTaskIcon").innerHTML = taskIcons['singing'][lang]
    //document.getElementById("emotionTaskIcon1").innerHTML = taskIcons['emotion1'][lang]
    document.getElementById("emotionTaskIcon2").innerHTML = taskIcons['emotion2'][lang]
    //document.getElementById("emotionTaskIcon1").innerHTML = taskIcons['emotion1'][lang]

    Array.from(document.querySelectorAll("#emotionTaskIcon1")).map(i => i.innerHTML = taskIcons['emotion1'][lang])

    document.getElementById("surveyTaskIcon").innerHTML = taskIcons['survey'][lang]
    document.getElementById("mbemaTaskIcon").innerHTML = taskIcons['MBEMA'][lang]
    document.getElementById("rhythmTaskIcon").innerHTML = taskIcons['rhythm'][lang]


    //Add estimated time
    if(version == "short"){
      document.getElementById("movementTaskIconTime").innerHTML = taskIcons['movementTime'][lang]
      document.getElementById("singingTaskIconTime").innerHTML = taskIcons['singingTime'][lang]
      document.getElementById("emotionTaskIcon2Time").innerHTML = taskIcons['emotion2Time'][lang]
      Array.from(document.querySelectorAll("#emotionTaskIcon1Time")).map(i => i.innerHTML = taskIcons['emotion1Time'][lang])
      document.getElementById("surveyTaskIconTime").innerHTML = taskIcons['surveyTime'][lang]
      document.getElementById("mbemaTaskIconTime").innerHTML = taskIcons['MBEMATime'][lang]
      document.getElementById("rhythmTaskIconTime").innerHTML = taskIcons['rhythmTime'][lang]
    } else {
      console.log("long")
    }
    //End of add estimated time

    document.getElementById("langEng").onclick = function(){
      changeLangURL("eng", studyID)
    }
    document.getElementById("langFi").onclick = function(){
      changeLangURL("fi", studyID)
    }

    //Watch if user logged in (userID is read at the top of this file)
      if(userID !== null){ //If user logged in, stay in choose battery, else go to auth
        console.log(userID)
        //document.getElementById("userName").innerHTML = "Hello, " + user.displayName
        document.getElementById("linkToMovement").onclick = function(){
          var movementRedirect = studyLinks['movementLink'] + '?lang=' + lang + '&user=' + userID + '&studyID=' + studyID + '&uniqueID=' + uniqueID;
          location.href = movementRedirect
        }
        document.getElementById("linkToEmotion").onclick = function(){
          var emotionRedirect = studyLinks['emotionLink'] + '?lang=' + lang + '&user=' + userID  + '&studyID=' + studyID + '&uniqueID=' + uniqueID;
          location.href = emotionRedirect
        }
        document.getElementById("linkToEmotionAdaptive").onclick = function(){
          var emotionRedirect = studyLinks['emotionAdaptiveLink'] + '?lang=' + lang + '&user=' + userID + '&part=One' + '&studyID=' + studyID + '&uniqueID=' + uniqueID;
          location.href = emotionRedirect
        }
        document.getElementById("linkToEmotionAdaptive2").onclick = function(){
          var emotionRedirect = studyLinks['emotionAdaptiveLink'] + '?lang=' + lang + '&user=' + userID + '&part=Two' + '&studyID=' + studyID + '&uniqueID=' + uniqueID;
          location.href = emotionRedirect
        }
        document.getElementById("taskSharedMeasures").onclick = function(){
          var sharedDirect = studyLinks['sharedLink'] + '?lang=' + lang + '&user=' + userID + '&studyID=' + studyID + '&uniqueID=' + uniqueID;
          location.href = sharedDirect
        }
        document.getElementById("taskMBEMA").onclick = function(){
          var mbemaDirect = studyLinks['mbema'] + '?lang=' + lang + '&user=' + userID + '&studyID=' + studyID + '&uniqueID=' + uniqueID;
          location.href = mbemaDirect
        }
        document.getElementById("taskSinging").onclick = function(){
          var singingDirect = studyLinks['singingLink'] + '?lang=' + lang + '&user=' + userID + '&studyID=' + studyID + '&uniqueID=' + uniqueID;
          location.href = singingDirect
        }
        document.getElementById("taskRhythm").onclick = function(){
          var rhythmDirect = studyLinks['rhythmLink'] + '?lang=' + lang + '&user=' + userID + '&studyID=' + studyID + '&uniqueID=' + uniqueID;
          location.href = rhythmDirect
        }
      } else {
        location.href = "/";
      }
