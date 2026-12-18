import {test} from 'node:test';
import assert from 'node:assert/strict';
import {deliveryDuration} from '../src/data/orderDisplay.js';
test('delivery duration uses admin input or legacy dispatch message, never a default',()=>{
 assert.equal(deliveryDuration({deliveryDays:7}),7);
 assert.equal(deliveryDuration({estimatedDelivery:'2026-12-07',notifications:[{date:'2026-12-04',message:'Demo payment approved. Your order is on its way. Estimated delivery: 3 days.'}]}),3);
 assert.equal(deliveryDuration({estimatedDelivery:'2026-12-07',notifications:[]}),null);
 assert.equal(deliveryDuration({}),null);
});

import {uniqueImages} from '../src/data/productGallery.js';
test('admin photo list removes blanks and duplicates without changing order',()=>{
 assert.deepEqual(uniqueImages([' /assets/front.png ',null,'','/assets/back.png','/assets/front.png']),['/assets/front.png','/assets/back.png']);
 assert.deepEqual(uniqueImages(undefined),[]);
});
