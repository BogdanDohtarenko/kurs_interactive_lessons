import {test} from 'node:test';
import assert from 'node:assert/strict';
import {summarize} from '../src/utils/progress.js';
test('empty progress',()=>{const s=summarize([]);assert.equal(s.lessonsCount,0);assert.equal(s.activeCourses,0);});
test('separate result types, actual course count',()=>{const s=summarize([{lessonId:'a',courseId:'c',isCompleted:true,testResult:{score:100,passed:true},taskResults:{t:{score:8,maxScore:10},u:{score:4,maxScore:5}}},{lessonId:'b',courseId:'c',isCompleted:false,testResult:{score:67,passed:false}}]);assert.equal(s.lessonsCount,1);assert.equal(s.testsPassed,1);assert.equal(s.testsCount,2);assert.equal(s.avgTestScore,84);assert.equal(s.tasksCount,2);assert.equal(s.avgTaskScore,6);assert.equal(s.activeCourses,1);});
