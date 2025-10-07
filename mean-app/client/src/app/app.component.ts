import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { trigger, transition, style, animate, query, group, animateChild } from '@angular/animations';


@Component({
  selector: 'app-root',
 group-A-features/unittesting-SatyaMythri
  standalone: true,

 main-group-A
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  animations: [
    trigger('routeAnimations', [
      transition('LoginPage <=> RegisterPage', [
        style({ position: 'relative' }),
        query(':enter, :leave', [
          style({
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%'
          })
        ], { optional: true }),
        group([
          query(':leave', [
            animate('600ms cubic-bezier(.55,0,.1,1)',
              style({
                transform: 'rotateY(90deg)',
                opacity: 0
              })
            )
          ], { optional: true }),
          query(':enter', [
            style({
              transform: 'rotateY(-90deg)',
              opacity: 0
            }),
            animate('600ms cubic-bezier(.55,0,.1,1)',
              style({
                transform: 'rotateY(0)',
                opacity: 1
              })
            )
          ], { optional: true })
        ]),
        query(':enter', animateChild(), { optional: true })
      ])
    ])
  ]
})
export class AppComponent {
  title = 'mean-app';

  prepareRoute(outlet: RouterOutlet) {
    const route = outlet.activatedRouteData['animation'];
    return route;
  }
}


