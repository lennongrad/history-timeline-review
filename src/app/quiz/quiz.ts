import { NgFor, NgIf } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { DragulaModule, DragulaService } from 'ng2-dragula';


export type TimelineEntry = [any, string];
export type Period = [number, number, string]

@Component({
  selector: 'app-quiz',
  imports: [DragulaModule, NgFor, NgIf],
  templateUrl: './quiz.html',
  styleUrl: './quiz.less',
})
export class Quiz {
  public answersRevealed: boolean = false;

  resultsString: string = "";
  resultColor: string = "#fff";

  public periods: Array<Period> = [
    [1491, 1607, "Period 1"],
    [1607, 1754, "Period 2"],
    [1754, 1800, "Period 3"],
    [1800, 1844, "Period 4"],
    [1844, 1877, "Period 5"],
    [1877, 1898, "Period 6"],
    [1898, 1945, "Period 7"],
    [1945, 1980, "Period 8"],
    [1980, 2026, "Period 9"],
  ]

  public eventsAll: Array<TimelineEntry> = []

  public events: Array<Array<TimelineEntry>> = [
    [], [], [], [], [], [], [], [], []
  ]

  public group: Array<any> = [];

  constructor(private dragulaService: DragulaService, private http: HttpClient) {
    this.dragulaService.createGroup("COLUMNS", {
      direction: 'horizontal',
      moves: (el, source, handle) => handle?.className === "group-handle"
    });

    this.http.get<TimelineEntry[]>("assets/events.json").subscribe(data => {
      data.forEach(datum => {
        var year = parseInt(datum[0])
        var newDatum: TimelineEntry = [year, datum[1]]
        this.periods.forEach((period, index) => {
          if(period[0] <= year && period[1] > year){
            newDatum.push(period[2])
            this.events[index].push(newDatum)
          }
        })
        this.eventsAll.push(newDatum)
      })
    });
  }

  shuffle(array: any) {
    let currentIndex = array.length;

    // While there remain elements to shuffle...
    while (currentIndex != 0) {

      // Pick a remaining element...
      let randomIndex = Math.floor(Math.random() * currentIndex);
      currentIndex--;

      // And swap it with the current element.
      [array[currentIndex], array[randomIndex]] = [
        array[randomIndex], array[currentIndex]];
    }
  }

  randomItem(arr: any) {
    return arr[Math.floor(Math.random() * arr.length)]
  }

  checkAnswers() {
    var amountWrong = 0
    for(var i = 1; i < this.group.length; i++){
      if(this.group[i][0] < this.group[i-1][0]){
        amountWrong += 1
      }
    }
    this.resultsString = `${amountWrong} wrong`
    this.resultColor = "#fff"

    if(amountWrong == 0){
      this.resultsString = "All right!"
      this.resultColor = "#0A0"
    }
  }

  revealAnswers() {
    this.answersRevealed = true
  }

  newChallenge(difficulty: string) {
    this.group = []
    this.answersRevealed = false
    this.resultsString = ""

    switch(difficulty){
      case "Easy":
        this.events.forEach(period => {
          this.group.push(this.randomItem(period))
        })
        break
      case "Medium":
        this.group = this.eventsAll
        break
      case "Hard":
        this.group = this.randomItem(this.events)
        while(this.group.length < 9){
          this.group = this.randomItem(this.events)
        }
        break
    }
    
    this.shuffle(this.group)
    this.group = this.group.slice(0, 9)

  }
}
